"""Shared helpers for MongoDB CRUD endpoints."""
from typing import Any, Dict, List, Optional

from fastapi import HTTPException


def strip_mongo_id(document: Dict[str, Any]) -> Dict[str, Any]:
    document.pop('_id', None)
    return document


def strip_mongo_ids(documents: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return [strip_mongo_id(document) for document in documents]


async def find_one_or_404(
    collection,
    filter: Optional[Dict[str, Any]] = None,
    *,
    not_found_detail: str
) -> Dict[str, Any]:
    document = await collection.find_one(filter or {})
    if not document:
        raise HTTPException(status_code=404, detail=not_found_detail)
    return strip_mongo_id(document)


async def find_all(collection, filter: Optional[Dict[str, Any]] = None, sort=None, limit: int = 1000):
    cursor = collection.find(filter or {})
    if sort:
        cursor = cursor.sort(*sort)
    return strip_mongo_ids(await cursor.to_list(limit))


async def update_one_or_404(
    collection,
    filter: Dict[str, Any],
    update_model,
    *,
    not_found_detail: str
) -> Dict[str, Any]:
    update_data = {k: v for k, v in update_model.dict().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")

    result = await collection.update_one(filter, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail=not_found_detail)

    return await find_one_or_404(collection, filter, not_found_detail=not_found_detail)


async def delete_one_or_404(
    collection,
    filter: Dict[str, Any],
    *,
    not_found_detail: str,
    success_message: str
) -> Dict[str, str]:
    result = await collection.delete_one(filter)
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail=not_found_detail)
    return {"message": success_message}


async def insert_model(collection, model):
    await collection.insert_one(model.dict())
    return model


async def seed_collection(collection, documents, logger, label: str) -> None:
    if await collection.count_documents({}) == 0:
        await collection.insert_many(documents)
        logger.info(f"{label} seeded")
