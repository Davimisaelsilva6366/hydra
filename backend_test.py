import requests
import sys
import json
from datetime import datetime, timedelta

class CourseAPITester:
    def __init__(self, base_url="https://25a41746-604b-41d8-9593-2f7f9e135acf.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_data = {}

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict):
                        print(f"   Response keys: {list(response_data.keys())}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_stats_endpoint(self):
        """Test platform statistics endpoint"""
        success, response = self.run_test(
            "Platform Stats",
            "GET",
            "api/stats",
            200
        )
        if success:
            self.test_data['stats'] = response
            print(f"   📊 Total Courses: {response.get('total_courses', 'N/A')}")
            print(f"   👥 Total Students: {response.get('total_students', 'N/A')}")
            print(f"   📚 Categories: {response.get('categories', 'N/A')}")
            print(f"   🌍 Languages: {response.get('languages', 'N/A')}")
        return success

    def test_categories_endpoint(self):
        """Test categories endpoint"""
        success, response = self.run_test(
            "Categories",
            "GET",
            "api/categories",
            200
        )
        if success:
            self.test_data['categories'] = response.get('categories', [])
            print(f"   📂 Found {len(self.test_data['categories'])} categories")
            print(f"   Categories: {', '.join(self.test_data['categories'][:5])}...")
        return success

    def test_courses_endpoint(self):
        """Test courses endpoint with various parameters"""
        # Test basic courses fetch
        success, response = self.run_test(
            "Courses - Basic",
            "GET",
            "api/courses",
            200,
            params={'limit': 5}
        )
        if success:
            courses = response.get('courses', [])
            print(f"   📖 Found {len(courses)} courses")
            if courses:
                first_course = courses[0]
                self.test_data['sample_course'] = first_course
                print(f"   Sample course: {first_course.get('title', {}).get('en', 'N/A')}")
                print(f"   Course ID: {first_course.get('id', 'N/A')}")

        # Test courses with category filter
        if self.test_data.get('categories'):
            category = self.test_data['categories'][0]
            success2, response2 = self.run_test(
                f"Courses - Category Filter ({category})",
                "GET",
                "api/courses",
                200,
                params={'category': category, 'limit': 3}
            )

        # Test courses with difficulty filter
        success3, response3 = self.run_test(
            "Courses - Difficulty Filter (easy)",
            "GET",
            "api/courses",
            200,
            params={'difficulty': 'easy', 'limit': 3}
        )

        # Test courses with search
        success4, response4 = self.run_test(
            "Courses - Search",
            "GET",
            "api/courses",
            200,
            params={'search': 'Programming', 'limit': 3}
        )

        return success

    def test_single_course_endpoint(self):
        """Test single course endpoint"""
        if not self.test_data.get('sample_course'):
            print("⚠️  Skipping single course test - no sample course available")
            return True

        course_id = self.test_data['sample_course']['id']
        success, response = self.run_test(
            "Single Course",
            "GET",
            f"api/courses/{course_id}",
            200
        )
        if success:
            print(f"   📖 Course Title: {response.get('title', {}).get('en', 'N/A')}")
            print(f"   👨‍🏫 Instructor: {response.get('instructor', 'N/A')}")
            print(f"   ⭐ Rating: {response.get('rating', 'N/A')}")
        return success

    def test_goals_endpoints(self):
        """Test goals creation and retrieval"""
        # Create a goal
        goal_data = {
            "title": {
                "en": "Test Learning Goal",
                "pt": "Meta de Aprendizado Teste",
                "es": "Meta de Aprendizaje de Prueba"
            },
            "description": {
                "en": "Complete 10 programming courses",
                "pt": "Completar 10 cursos de programação",
                "es": "Completar 10 cursos de programación"
            },
            "target_courses": 10,
            "target_date": (datetime.now() + timedelta(days=90)).strftime("%Y-%m-%d")
        }

        success, response = self.run_test(
            "Create Goal",
            "POST",
            "api/goals",
            200,
            data=goal_data
        )
        
        if success:
            goal_id = response.get('goal_id')
            print(f"   🎯 Created goal with ID: {goal_id}")

        # Get goals
        success2, response2 = self.run_test(
            "Get Goals",
            "GET",
            "api/goals",
            200
        )
        
        if success2:
            goals = response2.get('goals', [])
            print(f"   📋 Found {len(goals)} goals")

        return success and success2

    def test_certificates_endpoints(self):
        """Test certificate generation and retrieval"""
        if not self.test_data.get('sample_course'):
            print("⚠️  Skipping certificate test - no sample course available")
            return True

        course = self.test_data['sample_course']
        cert_data = {
            "course_id": course['id'],
            "student_name": "Test Student",
            "course_title": course['title']['en'],
            "instructor_name": course['instructor']
        }

        # Generate certificate
        success, response = self.run_test(
            "Generate Certificate",
            "POST",
            "api/certificates/generate",
            200,
            data=cert_data
        )
        
        certificate_id = None
        if success:
            certificate_id = response.get('certificate_id')
            print(f"   🏆 Generated certificate with ID: {certificate_id}")

        # Get certificates
        success2, response2 = self.run_test(
            "Get Certificates",
            "GET",
            "api/certificates",
            200
        )
        
        if success2:
            certificates = response2.get('certificates', [])
            print(f"   📜 Found {len(certificates)} certificates")

        # Test certificate download (just check if endpoint responds)
        if certificate_id:
            success3, _ = self.run_test(
                "Download Certificate",
                "GET",
                f"api/certificates/{certificate_id}/download",
                200
            )
        else:
            success3 = True

        return success and success2 and success3

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Course Platform API Tests")
        print("=" * 50)

        # Test all endpoints
        tests = [
            ("Platform Stats", self.test_stats_endpoint),
            ("Categories", self.test_categories_endpoint),
            ("Courses", self.test_courses_endpoint),
            ("Single Course", self.test_single_course_endpoint),
            ("Goals", self.test_goals_endpoints),
            ("Certificates", self.test_certificates_endpoints)
        ]

        for test_name, test_func in tests:
            print(f"\n📋 Running {test_name} Tests...")
            try:
                test_func()
            except Exception as e:
                print(f"❌ {test_name} test failed with exception: {str(e)}")

        # Print final results
        print("\n" + "=" * 50)
        print(f"📊 Final Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed! Backend API is working correctly.")
            return 0
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed.")
            return 1

def main():
    tester = CourseAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())