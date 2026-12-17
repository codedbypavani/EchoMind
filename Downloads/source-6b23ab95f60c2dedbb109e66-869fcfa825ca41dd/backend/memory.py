
import os
from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

BANK_ID = "echomind-glowtheory-test"


def get_client():
    return Hindsight(
        base_url=os.environ["HINDSIGHT_BASE_URL"],
        api_key=os.environ["HINDSIGHT_API_KEY"],
        timeout=60.0
    )


def retrieve_memories(query, bank_id=BANK_ID):

    client = get_client()

    try:
        response = client.recall(
            bank_id=bank_id,
            query=query
        )

        return [
            memory.text
            for memory in response.results
        ]

    finally:
        client.close()


def retain_memory(content, bank_id=BANK_ID):

    client = get_client()

    try:
        client.retain(
            bank_id=bank_id,
            content=content
        )

        return {
            "status": "submitted",
            "bank_id": bank_id
        }

    finally:
        client.close()
