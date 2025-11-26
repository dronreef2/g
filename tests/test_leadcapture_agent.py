
import unittest
from unittest.mock import patch, MagicMock, AsyncMock
import asyncio
import os
import sys
from datetime import datetime

# Add the project root to the Python path
project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, project_root)

from app.agents.leadcapture_agent import LeadCaptureAgent, LeadQualification

class TestLeadCaptureAgent(unittest.TestCase):

    @patch('app.agents.leadcapture_agent.genai.GenerativeModel')
    @patch('app.agents.leadcapture_agent.bigquery.Client')
    def test_initialization(self, mock_bigquery_client, mock_generative_model):
        agent = LeadCaptureAgent()
        self.assertIsNotNone(agent.model)
        self.assertIsNotNone(agent.client)
        self.assertEqual(agent.leads_processed, 0)
        self.assertEqual(agent.avg_score, 0.0)

    def test_capture_lead(self):
        async def run_test():
            agent = LeadCaptureAgent()
            lead_data = await agent.capture_lead(
                name="Test User",
                email="test@example.com",
                phone="1234567890",
                message="Test message",
                source="test"
            )
            self.assertEqual(lead_data['name'], "Test User")
            self.assertEqual(lead_data['email'], "test@example.com")
            self.assertIn('timestamp', lead_data)
        
        asyncio.run(run_test())

    @patch('app.agents.leadcapture_agent.genai.GenerativeModel.generate_content')
    def test_qualify_lead_with_ai(self, mock_generate_content):
        async def run_test():
            agent = LeadCaptureAgent()
            mock_response = MagicMock()
            mock_response.text = '{"score": 85, "qualification": "hot", "budget_range": "B", "urgency": "high", "preferred_contact": "whatsapp", "property_type": "apartamento", "location_preference": "Natal", "notes": "Test notes", "confidence": 0.9}'
            mock_generate_content.return_value = mock_response

            lead_data = {"name": "Test User", "email": "test@example.com"}
            qualification = await agent.qualify_lead_with_ai(lead_data)

            self.assertIsInstance(qualification, LeadQualification)
            self.assertEqual(qualification.score, 85)
            self.assertEqual(qualification.qualification, "hot")
        
        asyncio.run(run_test())

    @patch('app.agents.leadcapture_agent.bigquery.Client')
    def test_save_to_bigquery(self, mock_bigquery_client):
        async def run_test():
            mock_client_instance = mock_bigquery_client.return_value
            mock_client_instance.insert_rows_json.return_value = []
            agent = LeadCaptureAgent()

            lead_data = {"name": "Test User", "email": "test@example.com"}
            qualification = LeadQualification(score=85, qualification="hot", budget_range="B", urgency="high", preferred_contact="whatsapp", property_type="apartamento", location_preference="Natal", notes="Test notes", confidence=0.9)

            saved = await agent.save_to_bigquery(lead_data, qualification)

            self.assertTrue(saved)
            self.assertEqual(agent.leads_processed, 1)
        
        asyncio.run(run_test())

    @patch('app.agents.leadcapture_agent.LeadCaptureAgent.capture_lead', new_callable=AsyncMock)
    @patch('app.agents.leadcapture_agent.LeadCaptureAgent.qualify_lead_with_ai', new_callable=AsyncMock)
    @patch('app.agents.leadcapture_agent.LeadCaptureAgent.save_to_bigquery', new_callable=AsyncMock)
    def test_process_lead(self, mock_save_to_bigquery, mock_qualify_lead_with_ai, mock_capture_lead):
        async def run_test():
            agent = LeadCaptureAgent()
            mock_capture_lead.return_value = {"name": "Test User", "email": "test@example.com"}
            mock_qualify_lead_with_ai.return_value = LeadQualification(score=85, qualification="hot", budget_range="B", urgency="high", preferred_contact="whatsapp", property_type="apartamento", location_preference="Natal", notes="Test notes", confidence=0.9)
            mock_save_to_bigquery.return_value = True

            result = await agent.process_lead(
                name="Test User",
                email="test@example.com",
                phone="1234567890"
            )

            self.assertTrue(result['success'])
            self.assertEqual(result['qualification']['score'], 85)
            self.assertTrue(result['saved_to_db'])
        
        asyncio.run(run_test())

if __name__ == '__main__':
    unittest.main()
