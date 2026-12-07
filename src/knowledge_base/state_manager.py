from typing import TypedDict, Annotated
from langgraph.graph import add_messages


class TravelAgentState(TypedDict):
    ui_response: str
    agent_response: str
    user_input: str
    chat_history: Annotated[list, add_messages]


def get_history(state: TravelAgentState) -> list:
    return state.get("chat_history", [])


def append_message(state: TravelAgentState, role: str, content: str) -> list:
    history = get_history(state)
    return history + [{"role": role, "content": content}]


def build_initial_state(user_input: str) -> TravelAgentState:
    return TravelAgentState(
        ui_response="",
        agent_response="",
        user_input=user_input,
        chat_history=[],
    )


def resume_state(existing_state: TravelAgentState, user_input: str) -> TravelAgentState:
    return {
        **existing_state,
        "user_input": user_input,
    }