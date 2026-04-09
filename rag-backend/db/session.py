import os
from sqlalchemy import create_engine, Column, String, Text, DateTime, Integer
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./docmind.db")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


class Message(Base):
    __tablename__ = "messages"
    id = Column(Integer, primary_key=True, autoincrement=True)
    session_id = Column(String, index=True)
    doc_id = Column(String, index=True)
    role = Column(String)          # "user" | "assistant"
    content = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


def init_db():
    Base.metadata.create_all(bind=engine)


def save_message(session_id: str, doc_id: str, role: str, content: str):
    db = SessionLocal()
    try:
        msg = Message(session_id=session_id, doc_id=doc_id, role=role, content=content)
        db.add(msg)
        db.commit()
    finally:
        db.close()


def get_history(session_id: str):
    db = SessionLocal()
    try:
        msgs = db.query(Message).filter(Message.session_id == session_id).order_by(Message.created_at).all()
        return [{"role": m.role, "content": m.content, "timestamp": str(m.created_at)} for m in msgs]
    finally:
        db.close()
