from app.models.schedule_model import Schedule
from app.database.db import db
from datetime import datetime


def create_schedule(data):

    schedule = Schedule(
        days_of_week=data["days_of_week"],
        start_time=datetime.strptime(data["start_time"], "%H:%M:%S").time(),
        end_time=datetime.strptime(data["end_time"], "%H:%M:%S").time()
    )

    db.session.add(schedule)
    db.session.commit()

    return schedule


def get_schedules():

    return Schedule.query.all()



def update_schedule(schedule_id, updated_data):

    schedule = Schedule.query.get(schedule_id)

    if not schedule:
        return None

    for key, value in updated_data.items():
        setattr(schedule, key, value)

    db.session.commit()

    return schedule


def delete_schedule(schedule_id):

    schedule = Schedule.query.get(schedule_id)

    if not schedule:
        return None

    db.session.delete(schedule)
    db.session.commit()

    return schedule