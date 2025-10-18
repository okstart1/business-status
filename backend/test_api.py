#!/usr/bin/env python3
"""
Test script to verify API functionality.
Run this after starting the server to test all endpoints.
"""
import asyncio
import httpx
import json
from datetime import datetime

BASE_URL = "http://localhost:8000"

async def test_api():
    """Test the API endpoints."""
    async with httpx.AsyncClient(timeout=30.0) as client:

        print("🧪 Testing Dashboard Analytics API")
        print("=" * 50)

        # Test health endpoint
        print("\n1. Testing health endpoint...")
        try:
            response = await client.get(f"{BASE_URL}/health")
            print(f"   Status: {response.status_code}")
            print(f"   Response: {response.json()}")
        except Exception as e:
            print(f"   Error: {e}")

        # Test API info endpoint
        print("\n2. Testing API info endpoint...")
        try:
            response = await client.get(f"{BASE_URL}/api/info")
            print(f"   Status: {response.status_code}")
            print(f"   Response: {json.dumps(response.json(), indent=2)}")
        except Exception as e:
            print(f"   Error: {e}")

        # Test user registration
        print("\n3. Testing user registration...")
        test_user = {
            "email": "test@example.com",
            "username": "testuser",
            "password": "testpass123"
        }

        try:
            response = await client.post(f"{BASE_URL}/api/auth/register", json=test_user)
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                user_data = response.json()
                print(f"   User created: {user_data['username']} ({user_data['email']})")
            else:
                print(f"   Response: {response.text}")
        except Exception as e:
            print(f"   Error: {e}")

        # Test user login
        print("\n4. Testing user login...")
        login_data = {
            "email": test_user["email"],
            "password": test_user["password"]
        }

        token = None
        try:
            response = await client.post(f"{BASE_URL}/api/auth/login", json=login_data)
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                token_data = response.json()
                token = token_data["access_token"]
                print(f"   Token received: {token[:50]}...")
            else:
                print(f"   Response: {response.text}")
        except Exception as e:
            print(f"   Error: {e}")

        if not token:
            print("❌ Cannot continue without authentication token")
            return

        headers = {"Authorization": f"Bearer {token}"}

        # Test get current user
        print("\n5. Testing get current user...")
        try:
            response = await client.get(f"{BASE_URL}/api/auth/me", headers=headers)
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                user_data = response.json()
                print(f"   Current user: {user_data['username']} ({user_data['email']})")
            else:
                print(f"   Response: {response.text}")
        except Exception as e:
            print(f"   Error: {e}")

        # Test create metric
        print("\n6. Testing create metric...")
        metric_data = {
            "metric_name": "test_revenue",
            "metric_value": 12500.75,
            "metric_type": "gauge",
            "metadata": {
                "currency": "USD",
                "period": "monthly",
                "source": "api_test"
            }
        }

        try:
            response = await client.post(f"{BASE_URL}/api/metrics", json=metric_data, headers=headers)
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                created_metric = response.json()
                print(f"   Metric created: {created_metric['metric_name']} = {created_metric['metric_value']}")
                metric_id = created_metric["id"]
            else:
                print(f"   Response: {response.text}")
                metric_id = None
        except Exception as e:
            print(f"   Error: {e}")
            metric_id = None

        # Test list metrics
        print("\n7. Testing list metrics...")
        try:
            response = await client.get(f"{BASE_URL}/api/metrics", headers=headers)
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                metrics = response.json()
                print(f"   Found {len(metrics)} metrics")
                for metric in metrics[:3]:  # Show first 3
                    print(f"     - {metric['metric_name']}: {metric['metric_value']} ({metric['metric_type']})")
            else:
                print(f"   Response: {response.text}")
        except Exception as e:
            print(f"   Error: {e}")

        # Test create dashboard config
        print("\n8. Testing create dashboard configuration...")
        dashboard_config = {
            "name": "Test Dashboard",
            "description": "A test dashboard configuration",
            "config_json": {
                "layout": "grid",
                "widgets": [
                    {
                        "id": "revenue_widget",
                        "type": "metric",
                        "title": "Revenue",
                        "metric_name": "test_revenue",
                        "position": {"x": 0, "y": 0, "w": 6, "h": 4}
                    }
                ],
                "theme": "light",
                "refresh_interval": 30
            },
            "is_default": True
        }

        try:
            response = await client.post(f"{BASE_URL}/api/dashboard", json=dashboard_config, headers=headers)
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                created_dashboard = response.json()
                print(f"   Dashboard created: {created_dashboard['name']}")
            else:
                print(f"   Response: {response.text}")
        except Exception as e:
            print(f"   Error: {e}")

        # Test metrics summary
        print("\n9. Testing metrics summary...")
        try:
            response = await client.get(f"{BASE_URL}/api/metrics/summary", headers=headers)
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                summaries = response.json()
                print(f"   Found {len(summaries)} metric summaries")
                for summary in summaries[:3]:  # Show first 3
                    print(f"     - {summary['metric_name']}: avg={summary['avg_value']}, count={summary['count']}")
            else:
                print(f"   Response: {response.text}")
        except Exception as e:
            print(f"   Error: {e}")

        print("\n" + "=" * 50)
        print("✅ API testing completed!")
        print(f"🌐 Access API docs at: {BASE_URL}/docs")
        print(f"📚 Access ReDoc at: {BASE_URL}/redoc")

if __name__ == "__main__":
    print("Make sure the server is running: uvicorn app.main:app --reload")
    print("Starting API tests in 3 seconds...")
    asyncio.run(test_api())