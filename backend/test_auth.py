import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_auth_flow():
    print("Testing Seed Login...")
    res = client.post("/api/auth/login", json={
        "email": "recruiter@talentmind.ai",
        "password": "password123"
    })
    assert res.status_code == 200, f"Login failed: {res.text}"
    data = res.json()
    assert "token" in data
    assert data["user"]["email"] == "recruiter@talentmind.ai"
    token = data["token"]
    print("[OK] Seed Login Successful!")

    print("Testing /api/auth/me...")
    res_me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert res_me.status_code == 200
    assert res_me.json()["name"] == "Sarah Jenkins"
    print("[OK] Get Profile Successful!")

    print("Testing New User Signup...")
    res_signup = client.post("/api/auth/signup", json={
        "name": "Jane Doe",
        "email": "jane.doe@example.com",
        "password": "securepassword123",
        "role": "Hiring Manager",
        "company": "Acme Tech"
    })
    assert res_signup.status_code == 200
    signup_data = res_signup.json()
    assert signup_data["user"]["name"] == "Jane Doe"
    assert signup_data["user"]["avatar_initials"] == "JD"
    new_token = signup_data["token"]
    print("[OK] Signup Successful!")

    print("Testing Duplicate Email...")
    res_dup = client.post("/api/auth/signup", json={
        "name": "Jane Doe",
        "email": "jane.doe@example.com",
        "password": "securepassword123",
        "role": "Hiring Manager"
    })
    assert res_dup.status_code == 400
    print("[OK] Duplicate Email Blocked Properly!")

    print("Testing Invalid Password...")
    res_bad_pwd = client.post("/api/auth/login", json={
        "email": "recruiter@talentmind.ai",
        "password": "wrongpassword"
    })
    assert res_bad_pwd.status_code == 401
    print("[OK] Invalid Password Handled Properly!")

    print("Testing Logout...")
    res_logout = client.post("/api/auth/logout", headers={"Authorization": f"Bearer {new_token}"})
    assert res_logout.status_code == 200
    res_me_after = client.get("/api/auth/me", headers={"Authorization": f"Bearer {new_token}"})
    assert res_me_after.status_code == 401
    print("[OK] Logout Invalidated Token Successfully!")

if __name__ == "__main__":
    test_auth_flow()
    print("\nALL BACKEND AUTH TESTS PASSED PERFECTLY!")
