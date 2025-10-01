#!/usr/bin/env python
"""
Simple test script to verify authentication endpoints
"""
import requests
import json

BASE_URL = "http://localhost:8000/api"

def test_signup():
    """Test user signup"""
    print("Testing signup...")
    data = {
        "username": "testuser",
        "email": "test@example.com",
        "password": "testpass123"
    }
    
    response = requests.post(f"{BASE_URL}/auth/signup/", json=data)
    print(f"Signup response: {response.status_code}")
    if response.status_code == 201:
        print("✅ Signup successful!")
        return True
    else:
        print(f"❌ Signup failed: {response.text}")
        return False

def test_login():
    """Test user login"""
    print("\nTesting login...")
    data = {
        "username": "testuser",
        "password": "testpass123"
    }
    
    response = requests.post(f"{BASE_URL}/auth/login/", json=data)
    print(f"Login response: {response.status_code}")
    if response.status_code == 200:
        tokens = response.json()
        print("✅ Login successful!")
        print(f"Access token: {tokens['access'][:20]}...")
        return tokens
    else:
        print(f"❌ Login failed: {response.text}")
        return None

def test_me_endpoint(tokens):
    """Test /me endpoint with authentication"""
    print("\nTesting /me endpoint...")
    headers = {"Authorization": f"Bearer {tokens['access']}"}
    
    response = requests.get(f"{BASE_URL}/auth/me/", headers=headers)
    print(f"Me response: {response.status_code}")
    if response.status_code == 200:
        user_data = response.json()
        print("✅ /me endpoint successful!")
        print(f"User: {user_data}")
        return True
    else:
        print(f"❌ /me endpoint failed: {response.text}")
        return False

if __name__ == "__main__":
    print("🧪 Testing Authentication Endpoints\n")
    
    # Test signup
    if test_signup():
        # Test login
        tokens = test_login()
        if tokens:
            # Test authenticated endpoint
            test_me_endpoint(tokens)
    
    print("\n🎉 Authentication tests completed!")
