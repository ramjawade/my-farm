"""Regression: the chat asked "Which crop?" again after the farmer answered (24 Dec 2026).

A spray logged by chat ("TEST: आज Ram1 कापसावर फवारणी केली, औषध 450 रुपये") got
"Which crop is this for?", the farmer tapped "Cotton", and the same question came
back. Two server-side causes are covered here, end to end through
``/activities/parse`` with a stubbed model (never a live call):

1. A crop whose label equals its catalog name was listed twice under one name,
   so it was "ambiguous" against itself.
2. Two plantings of one crop on different lands were ambiguous even when the
   sentence named the land.
"""

from typing import Any
from uuid import uuid4

import pytest
from httpx import AsyncClient

from myfarm_api.core.db import get_session_factory
from myfarm_api.core.llm import get_llm_provider
from myfarm_api.main import app
from myfarm_api.models import CropCatalog
from tests.assistant_helpers import AUTH, Farm, signed_in
from tests.test_endpoints_chat_entry import WELL_FORMED, StubProvider


@pytest.fixture(autouse=True)
def _clear_overrides() -> Any:
    yield
    app.dependency_overrides.pop(get_llm_provider, None)


async def _catalog_name(ref: dict[str, str]) -> str:
    async with get_session_factory()() as session:
        crop = await session.get(CropCatalog, int(ref["crop_catalog_id"]))
        assert crop is not None
        return crop.name


async def _parse(client: AsyncClient, model_output: dict[str, Any]) -> dict[str, Any]:
    app.dependency_overrides[get_llm_provider] = lambda: StubProvider(
        result={**WELL_FORMED, **model_output}
    )
    resp = await client.post("/api/v1/activities/parse", headers=AUTH, json={"text": "t"})
    assert resp.status_code == 200, resp.text
    parsed: dict[str, Any] = resp.json()["parsed"]
    return parsed


@pytest.mark.asyncio
async def test_a_crop_labelled_with_its_own_name_resolves(
    client: AsyncClient, reference_ids: dict[str, str]
) -> None:
    name = await _catalog_name(reference_ids)
    with signed_in(f"reg1224_{uuid4()}"):
        farm = await Farm(client, reference_ids, "x").setup(label=name)
        parsed = await _parse(client, {"crop": name})
    assert parsed["crop_id"] == farm.crop_id
    assert parsed["dropped"] == []


@pytest.mark.asyncio
async def test_the_land_named_in_the_sentence_picks_its_crop(
    client: AsyncClient, reference_ids: dict[str, str]
) -> None:
    name = await _catalog_name(reference_ids)
    with signed_in(f"reg1224_{uuid4()}"):
        farm = await Farm(client, reference_ids, "x").setup(land_name="Ram1")
        ram2 = await farm.add_land("Ram2")
        on_ram2 = await farm.add_crop(ram2)

        on_ram1 = await _parse(client, {"crop": name, "land": "Ram1"})
        on_two = await _parse(client, {"crop": name, "land": "ram2"})
        no_land = await _parse(client, {"crop": name})

    assert (on_ram1["crop_id"], on_ram1["dropped"]) == (farm.crop_id, [])
    assert (on_two["crop_id"], on_two["dropped"]) == (on_ram2, [])
    # Without a land there is still no way to tell, so the client asks once.
    assert no_land["crop_id"] is None
    assert [(d["field"], d["reason"]) for d in no_land["dropped"]] == [("crop", "ambiguous")]
