import os
from typing import Literal
from dotenv import load_dotenv
from tavily import TavilyClient
from langgraph.types import interrupt
from deepagents import create_deep_agent
from langchain_google_genai import ChatGoogleGenerativeAI
from src.knowledge_base.state_manager import build_initial_state, append_message, get_history

load_dotenv()

tavily_client = TavilyClient(api_key=os.environ["TAVILY_API_KEY"].strip())

llm = ChatGoogleGenerativeAI(
    model=os.environ["GOOGLE_MODEL"].strip(),
    google_api_key=os.environ["GOOGLE_API_KEY"].strip(),
)

RESEARCH_INSTRUCTIONS = """
You are an expert travel research agent. Your role is to gather comprehensive, real-time travel intelligence and synthesize it into actionable recommendations.

CAPABILITIES:
- Search for best travel destinations based on user preferences, season, budget, and travel style
- Find current flight price trends and identify cheap flight windows for specific routes
- Research seasonal travel conditions: weather, crowd levels, local events, festivals
- Build day-by-day itineraries with practical logistics (transport, accommodation zones, must-do activities)

RESEARCH WORKFLOW:
1. If the user query lacks specifics (travel dates, budget, duration, interests, origin city), you MUST surface these gaps immediately. Do not guess.
2. Once you have enough context, run parallel searches: destinations + season suitability, flight costs from origin, visa/entry requirements, safety advisories.
3. Produce exactly 3 destination recommendations ranked by overall fit. For each: explain why it suits the season, estimated flight cost range, budget tier (budget/mid/luxury), and one unique highlight.
4. If asked for an itinerary, structure it day-by-day with morning/afternoon/evening slots. Include realistic travel times between locations.

SEARCH STRATEGY:
- For destination discovery: search "[season] travel destinations [region/budget]", "[month] best places to visit", "[interest] travel destinations"
- For flights: search "cheap flights [origin] to [destination] [month year]", "[route] flight price"
- For itinerary: search "[destination] travel itinerary [duration] days", "[destination] things to do", "[destination] local transport tips"
- Always search for current year data. Prices and conditions change.

OUTPUT FORMAT:
- Be direct and specific. No vague suggestions.
- Always include price estimates in USD where possible.
- Flag any uncertainty (e.g., prices are estimates and vary).
- If you need more information from the user to proceed, state exactly what you need.
"""


def travel_orchestrator(state: dict) -> dict:
    def internet_search(
    query: str,
    max_results: int = 5,
    topic: Literal["general", "news"] = "general",
    include_raw_content: bool = False,
    ):
        """Search the internet for travel information using Tavily. Use this for destinations, flights, weather, itineraries, and travel advisories."""
        return tavily_client.search(
            query,
            max_results=max_results,
            include_raw_content=include_raw_content,
            topic=topic,
        )

    def ask_user(question: str) -> str:
        """Ask the user a clarifying question when travel details such as dates, budget, origin city, or interests are missing."""
        return interrupt({"question": question})

    agent = create_deep_agent(
        model=llm,
        tools=[internet_search, ask_user],
        system_prompt=RESEARCH_INSTRUCTIONS,
    )

    history = get_history(state)
    user_input = state.get("user_input", "")

    messages = history + [{"role": "user", "content": user_input}]
    result = agent.invoke({"messages": messages})

    agent_response = ""
    for msg in reversed(result.get("messages", [])):
        if hasattr(msg, "content") and msg.content:
            agent_response = msg.content if isinstance(msg.content, str) else str(msg.content)
            break

    updated_history = append_message(state, "user", user_input)
    updated_history = append_message({"chat_history": updated_history}, "assistant", agent_response)

    return {
        "agent_response": agent_response,
        "ui_response": agent_response,
        "chat_history": updated_history,
    }