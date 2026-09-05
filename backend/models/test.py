from sqlalchemy import Column, Integer, String
from database import Base


class Test(Base):
    __tablename__ = "tests"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(
        String,
        nullable=False
    )

    exam_type = Column(
        String,
        nullable=False,
        default="JEE"
    )

    subject = Column(
        String,
        nullable=False,
        default="Physics"
    )

    duration_minutes = Column(
        Integer,
        nullable=False,
        default=30
    )

    school_name = Column(
    String,
    nullable=False,
    default="Demo School"
)