from langgraph.graph import StateGraph, END
from langgraph.checkpoint.memory import MemorySaver
from src.knowledge_base.state_manager import TravelAgentState
from src.agents.travel_orchestrator import travel_orchestrator

checkpointer = MemorySaver()

def build_graph():
    builder = StateGraph(TravelAgentState)
    builder.add_node("travel_orchestrator", travel_orchestrator)
    builder.set_entry_point("travel_orchestrator")
    builder.add_edge("travel_orchestrator", END)
    return builder.compile(checkpointer=checkpointer)

graph = build_graph()

def chat(user_input: str, thread_id: str = "default") -> str:
    config = {"configurable": {"thread_id": thread_id}}
    current = graph.get_state(config)

    if current and current.next:
        result = graph.invoke({"user_input": user_input}, config=config)
    else:
        result = graph.invoke(
            {"user_input": user_input, "chat_history": [], "ui_response": "", "agent_response": ""},
            config=config,
        )

    return result.get("ui_response", "")
