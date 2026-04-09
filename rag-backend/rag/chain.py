import os
from langchain_openai import ChatOpenAI
from langchain.prompts import ChatPromptTemplate
from langchain.schema.output_parser import StrOutputParser

SYSTEM_PROMPT = """You are DocMind, a precise document intelligence assistant.
Answer questions ONLY using the provided document context.
If the answer is not in the context, say: "I couldn't find this in the document."
Be concise, accurate, and cite specific details from the context."""

USER_PROMPT = """Document: {doc_name}

Context:
{context}

Question: {question}

Answer:"""


def generate_answer(question: str, context: str, doc_name: str) -> str:
    """Generate a grounded answer using LangChain + LLM."""
    llm = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0.1,
        api_key=os.getenv("OPENAI_API_KEY"),
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_PROMPT),
        ("human", USER_PROMPT),
    ])

    chain = prompt | llm | StrOutputParser()

    return chain.invoke({
        "doc_name": doc_name,
        "context": context,
        "question": question,
    })
