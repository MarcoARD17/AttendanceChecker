from app.database.db import db
from datetime import datetime

class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(db.String(100), nullable=False)

    email = db.Column(db.String(100), nullable=False, unique=True)

    password = db.Column(db.String(255), nullable=False)

    # Path where the face image is stored
    faces = db.relationship("UserFace", backref="user", lazy=True, cascade="all, delete-orphan")

    embedding_path = db.Column(db.String(255), nullable=False)

    role = db.Column(db.String(20), default="employee")

    state = db.Column(db.String(20), default="active")

    area_id = db.Column(db.Integer, db.ForeignKey("areas.id"), nullable=False)

    schedule_id = db.Column(db.Integer, db.ForeignKey("schedules.id"), nullable=False)

    created_at = db.Column(db.DateTime, default=datetime.now)

    updated_at = db.Column(db.DateTime, default=datetime.now, onupdate=datetime.now)

    # Relationships
    attendances = db.relationship("Attendance", backref="user", lazy=True)

    permissions = db.relationship("Permission", backref="user", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "faces": [face.to_dict() for face in self.faces],
            "role": self.role,
            "state": self.state,
            "area_id": self.area_id,
            "schedule_id": self.schedule_id,
            "created_at": self.created_at,
            "updated_at": self.updated_at
        }