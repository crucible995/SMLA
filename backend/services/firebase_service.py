import firebase_admin
from firebase_admin import credentials, storage
from datetime import timedelta
import logging
import os
from typing import Optional

logger = logging.getLogger(__name__)


class FirebaseService:
    """Service for uploading files to Firebase Storage and generating temporary URLs"""
    
    def __init__(self):
        self.app = None
        self.bucket = None
        self._initialize_firebase()
    
    def _initialize_firebase(self):
        """Initialize Firebase Admin SDK"""
        try:
            # Path to the Firebase service account key
            # Find the project root by looking for the key directory
            current_dir = os.path.dirname(os.path.abspath(__file__))
            
            # Try multiple possible locations for the key file
            possible_paths = [
                # When running from backend directory (main.py)
                os.path.join(os.path.dirname(current_dir), "key", "fir-integrationyay-firebase-adminsdk-xzqa1-86404075d1.json"),
                # When running from project root
                os.path.join(os.getcwd(), "key", "fir-integrationyay-firebase-adminsdk-xzqa1-86404075d1.json"),
                # When running tests from backend/tests
                os.path.join(os.path.dirname(os.path.dirname(current_dir)), "key", "fir-integrationyay-firebase-adminsdk-xzqa1-86404075d1.json"),
            ]
            
            key_path = None
            for path in possible_paths:
                if os.path.exists(path):
                    key_path = path
                    logger.info(f"Found Firebase key at: {key_path}")
                    break
            
            if not key_path:
                logger.error(f"Firebase key file not found. Tried paths:")
                for path in possible_paths:
                    logger.error(f"  - {path}")
                return
            
            if not os.path.exists(key_path):
                logger.error(f"Firebase key file not found at: {key_path}")
                return
            
            # Initialize Firebase app if not already done
            if not firebase_admin._apps:
                cred = credentials.Certificate(key_path)
                self.app = firebase_admin.initialize_app(cred, {
                    'storageBucket': 'fir-integrationyay.appspot.com'
                })
                logger.info("Firebase Admin SDK initialized successfully")
            else:
                self.app = firebase_admin.get_app()
                logger.info("Using existing Firebase Admin SDK instance")
            
            # Get storage bucket
            self.bucket = storage.bucket(app=self.app)
            
        except Exception as e:
            logger.error(f"Failed to initialize Firebase: {str(e)}")
            self.app = None
            self.bucket = None
    
    async def upload_audio_and_get_url(
        self, 
        local_file_path: str, 
        llm_identity: str, 
        turn_number: int,
        deployment_id: str,
        expiration_minutes: int = 30
    ) -> Optional[str]:
        """
        Upload audio file to Firebase Storage and return temporary URL.
        
        Args:
            local_file_path: Path to the local audio file
            llm_identity: Either 'worldsim' or 'embodied_agent_brain'
            turn_number: Turn number for organizing files
            deployment_id: Deployment ID for organizing files
            expiration_minutes: How long the URL should remain valid
            
        Returns:
            Temporary signed URL, or None if upload failed
        """
        if not self.bucket:
            logger.error("Firebase not initialized - cannot upload audio")
            return None
        
        if not os.path.exists(local_file_path):
            logger.error(f"Local audio file not found: {local_file_path}")
            return None
        
        try:
            # Create storage path: audio/{deployment_id}/{llm_identity}_turn_{turn_number}.wav
            filename = os.path.basename(local_file_path)
            storage_path = f"audio/{deployment_id}/{filename}"
            
            logger.info(f"Uploading audio to Firebase: {storage_path}")
            
            # Upload the file
            blob = self.bucket.blob(storage_path)
            
            with open(local_file_path, 'rb') as f:
                blob.upload_from_file(f, content_type='audio/wav')
            
            logger.info(f"Audio uploaded successfully to: {storage_path}")
            
            # Generate signed URL with expiration
            expiration_time = timedelta(minutes=expiration_minutes)
            signed_url = blob.generate_signed_url(
                expiration=expiration_time,
                method="GET"  # Read-only access
            )
            
            logger.info(f"Generated temporary URL (expires in {expiration_minutes} minutes)")
            return signed_url
            
        except Exception as e:
            logger.error(f"Error uploading audio to Firebase: {str(e)}")
            return None
    
    def cleanup_firebase_file(self, storage_path: str) -> None:
        """
        Delete a file from Firebase Storage.
        
        Args:
            storage_path: Path to the file in Firebase Storage
        """
        if not self.bucket:
            logger.warning("Firebase not initialized - cannot cleanup file")
            return
        
        try:
            blob = self.bucket.blob(storage_path)
            if blob.exists():
                blob.delete()
                logger.info(f"Cleaned up Firebase file: {storage_path}")
            else:
                logger.warning(f"Firebase file not found for cleanup: {storage_path}")
        except Exception as e:
            logger.warning(f"Failed to cleanup Firebase file {storage_path}: {str(e)}")
