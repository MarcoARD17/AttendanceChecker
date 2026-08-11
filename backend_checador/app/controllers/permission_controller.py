from app.models.permission_model import Permission
from app.database.db import db


def create_permission(data):

    permission = Permission(
        user_id=data["user_id"],
        start_date=data["start_date"],
        end_date=data["end_date"],
        reason=data["reason"],
        
    )

    db.session.add(permission)
    db.session.commit()

    return permission


def get_permissions():

    return Permission.query.all()


def get_user_permissions(user_id):

    return Permission.query.filter_by(user_id=user_id).all()

# controller
def get_permission(permission_id):
    return Permission.query.get(permission_id)
def update_permission(permission_id, updated_data):

    permission = Permission.query.get(permission_id)

    if not permission:
        return None

    for key, value in updated_data.items():
        setattr(permission, key, value)

    db.session.commit()

    return permission


def delete_permission(permission_id):

    permission = Permission.query.get(permission_id)

    if not permission:
        return None

    db.session.delete(permission)
    db.session.commit()

    return permission 