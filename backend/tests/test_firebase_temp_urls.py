import firebase_admin
from firebase_admin import credentials, storage
from datetime import timedelta
import asyncio
import aiohttp
import aiofiles
import os
import tempfile
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Firebase
cred = credentials.Certificate('/Users/teal/Desktop/organizedfolder/multi-dir/simu/a/simulation/key/fir-integrationyay-firebase-adminsdk-xzqa1-86404075d1.json')
firebase_app = firebase_admin.initialize_app(cred, {
    'storageBucket': 'fir-integrationyay.appspot.com'
})

async def upload_test_image():
    """Upload a test image to Firebase Storage"""
    bucket = storage.bucket(app=firebase_app)
    
    # Read the local image file
    local_image_path = '/Users/teal/Desktop/organizedfolder/multi-dir/simu/a/simulation/public/logo192.png'
    
    # Create a test path in storage
    storage_path = 'test/logo192.png'
    blob = bucket.blob(storage_path)
    
    # Upload the file
    with open(local_image_path, 'rb') as f:
        blob.upload_from_file(f, content_type='image/png')
    
    logger.info(f"Uploaded image to: {storage_path}")
    return storage_path

async def generate_temporary_url(file_path: str, expiration_minutes: int = 30):
    """
    Generate a temporary signed URL for a file in Firebase Storage
    
    Args:
        file_path: Path to the file in Firebase Storage
        expiration_minutes: How long the URL should remain valid
    
    Returns:
        Signed URL string
    """
    bucket = storage.bucket(app=firebase_app)
    blob = bucket.blob(file_path)
    
    # Check if file exists
    if not blob.exists():
        raise FileNotFoundError(f"File {file_path} not found in storage")
    
    # Generate signed URL with expiration
    expiration_time = timedelta(minutes=expiration_minutes)
    signed_url = blob.generate_signed_url(
        expiration=expiration_time,
        method="GET"  # Read-only access
    )
    
    return signed_url

async def download_from_temp_url(url: str):
    """Download a file using a temporary URL to verify it works"""
    temp_dir = tempfile.mkdtemp()
    
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(url) as response:
                if response.status != 200:
                    raise Exception(f"Failed to download. Status: {response.status}")
                
                # Save to temp file
                temp_file_path = os.path.join(temp_dir, 'downloaded_image.png')
                
                async with aiofiles.open(temp_file_path, 'wb') as f:
                    content = await response.read()
                    await f.write(content)
                
                file_size = os.path.getsize(temp_file_path)
                logger.info(f"Downloaded file successfully. Size: {file_size} bytes")
                logger.info(f"Saved to: {temp_file_path}")
                
                return temp_file_path
    
    finally:
        # Clean up
        import shutil
        if os.path.exists(temp_dir):
            shutil.rmtree(temp_dir)
            logger.info("Cleaned up temporary directory")

async def main():
    """Main test function"""
    logger.info("Starting Firebase temporary URL test...")
    
    try:
        # Step 1: Upload test image
        logger.info("\n1. Uploading test image to Firebase Storage...")
        storage_path = await upload_test_image()
        
        # Step 2: Generate temporary URL (30 minutes)
        logger.info("\n2. Generating temporary URL (30-minute expiration)...")
        temp_url = await generate_temporary_url(storage_path, expiration_minutes=30)
        logger.info(f"Generated temporary URL: {temp_url[:100]}...")  # Show first 100 chars
        print(f"\n🔗 Full temporary URL (30-minute expiration):\n{temp_url}\n")
        
        # Step 3: Test downloading from the temporary URL
        logger.info("\n3. Testing download from temporary URL...")
        downloaded_path = await download_from_temp_url(temp_url)
        
        # Step 4: Generate a shorter expiration URL for testing
        logger.info("\n4. Generating short-lived URL (5-minute expiration)...")
        short_url = await generate_temporary_url(storage_path, expiration_minutes=5)
        logger.info(f"Generated 5-minute URL: {short_url[:100]}...")
        
        # Step 5: Clean up - delete the test file from Firebase
        logger.info("\n5. Skipping cleanup - keeping test file in Firebase for manual testing...")
        # bucket = storage.bucket(app=firebase_app)
        # blob = bucket.blob(storage_path)
        # blob.delete()
        # logger.info("Test file deleted from Firebase Storage")
        
        logger.info("\n✅ All tests passed successfully!")
        
    except Exception as e:
        logger.error(f"❌ Test failed: {str(e)}")
        raise

if __name__ == "__main__":
    asyncio.run(main())