
from llm import generate_response
from memory import retrieve_memories, retain_memory

def ask_agent(prompt, use_memory=True):

    memories = []

    if use_memory:
        memories = retrieve_memories(prompt)

    result = generate_response(
        prompt=prompt,
        memories=memories
    )

    return {
        "answer": result["answer"],
        "model": result["model"],
        "tokens": result["tokens"],
        "memory_enabled": use_memory,
        "memory_count": len(memories),
        "memories": memories
    }

def teach_agent(content):
    return retain_memory(content)

def compare_responses(prompt):

    without_memory = ask_agent(
        prompt,
        use_memory=False
    )

    with_memory = ask_agent(
        prompt,
        use_memory=True
    )

    return {
        "without_memory": without_memory,
        "with_memory": with_memory
    }