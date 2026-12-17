
import os
from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

client = Hindsight(
    base_url=os.environ["HINDSIGHT_BASE_URL"],
    api_key=os.environ["HINDSIGHT_API_KEY"],
    timeout=60.0
)

BANK_ID = "echomind-glowtheory-test"

try:
    print("Creating memory bank...")

    client.create_bank(
        bank_id=BANK_ID,
        name="GlowTheory Test"
    )

    print("Storing brand knowledge...")

    client.retain(
        bank_id=BANK_ID,
        content=(
            "GlowTheory is a fictional skincare brand. "
            "Its audience prefers educational skincare reels "
            "and ingredient-focused content. "
            "Customers dislike aggressive promotional captions "
            "and frequently ask about fragrance."
        )
    )

    print("Memory retention request completed.")

    print("\nRetrieving brand knowledge...")

    response = client.recall(
        bank_id=BANK_ID,
        query="What type of content does GlowTheory's audience prefer?"
    )

    if response.results:
        print("\nMEMORY RETRIEVAL SUCCESSFUL\n")

        for memory in response.results:
            print(memory.text)
    else:
        print("No memories returned yet. Retry recall shortly.")

finally:
    client.close()