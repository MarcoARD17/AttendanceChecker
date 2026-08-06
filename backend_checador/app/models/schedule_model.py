from app.database.db import db
from datetime import datetime

class Schedule(db.Model):
    __tablename__ = "schedules"

    id = db.Column(db.Integer, primary_key=True)


    days_of_week = db.Column(db.String(20), nullable=False)
    # 1 = Monday
    # 2 = Tuesday
    # ...
    # 7 = Sunday

    start_time = db.Column(db.Time, nullable=False)

    end_time = db.Column(db.Time, nullable=False)

    created_at = db.Column(db.DateTime, default=datetime.now)

    updated_at = db.Column(db.DateTime, default=datetime.now, onupdate=datetime.now)

    #Relationship

    users = db.relationship("User", backref="schedule", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "days_of_week": self.days_of_week,
            "start_time": self.start_time.strftime("%H:%M:%S"),
            "end_time": self.end_time.strftime("%H:%M:%S"),
            "created_at": self.created_at,
            "updated_at": self.updated_at
        }