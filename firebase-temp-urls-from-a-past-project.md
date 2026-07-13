# Firebase Temporary URLs Guide

## Overview

This guide explains how to create and use temporary signed URLs in Firebase Storage for transferring data without permanently storing files under user-specific paths. This approach is useful when you need to provide time-limited access to files or transfer data between services without cluttering user storage.

## Why Use Temporary Signed URLs?

1. **Security**: URLs expire after a set time, preventing unauthorized long-term access
2. **Cost Efficiency**: No need to duplicate files for temporary transfers
3. **Clean Architecture**: Separates temporary data transfers from permanent user storage
4. **Flexibility**: Can control access duration and permissions per URL

## Implementation

### 1. Basic Setup

First, ensure you have Firebase Storage initialized:

```python
import firebase_admin
from firebase_admin import credentials, storage
from datetime import timedelta

# Initialize Firebase (if not already done)
cred = credentials.Certificate('path/to/serviceAccountKey.json')
firebase_app = firebase_admin.initialize_app(cred, {
    'storageBucket': 'your-bucket-name.appspot.com'
})
```

### 2. Generating Temporary Signed URLs

Here's how to generate temporary signed URLs from existing files in Firebase Storage:

```python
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
```

### 3. Real-World Examples from the Codebase

#### Example 1: Generating URLs for Multiple Images

```python
async def generate_image_urls(metadata: dict):
    """Generate temporary URLs for all images in a story"""
    try:
        bucket = storage.bucket()
        image_urls = []
        
        highest_image_number = metadata["highest_image_number"]
        user_id = metadata["user_id"]
        story_id = metadata["story_id"]
        
        for i in range(highest_image_number + 1):
            image_path = f"users/{user_id}/stories/story_{story_id}/ai_art_prompt_{i}_0.png"
            blob = bucket.blob(image_path)
            if blob.exists():
                # Create 30-minute temporary URL
                signed_url = blob.generate_signed_url(expiration=timedelta(minutes=30))
                image_urls.append(signed_url)
        
        return image_urls
    except Exception as e:
        logger.error(f"Error generating image URLs: {str(e)}")
        raise
```

#### Example 2: Longer Duration URLs for Processing

```python
async def get_image_paths(user_id, story_id, start_from_number=0):
    """Generate longer-duration URLs for video processing"""
    bucket = storage.bucket(app=firebase_app)
    prefix = f"users/{user_id}/stories/story_{story_id}/"
    
    blobs = list(bucket.list_blobs(prefix=prefix))
    image_urls = []
    
    for blob in blobs:
        if blob.name.endswith('.png'):
            # Extract image number from filename
            match = re.search(r'ai_art_prompt_(\d+)_', blob.name)
            if match:
                number = int(match.group(1))
                if number >= start_from_number:
                    # Generate URL with 1000 minutes expiration for long processing tasks
                    expiration_time = timedelta(minutes=1000)
                    signed_url = blob.generate_signed_url(
                        expiration=expiration_time,
                        method="GET"
                    )
                    image_urls.append((number, signed_url))
    
    return sorted(image_urls, key=lambda x: x[0])
```

### 4. Downloading Files from Temporary URLs

The `AudioProcessor` class shows how to download files from temporary URLs without creating new storage entries:

```python
class AudioProcessor:
    def __init__(self):
        self.temp_dir = tempfile.mkdtemp()

    async def download_files(self, urls: list):
        """Download files from temporary URLs to local temp directory"""
        CHUNK_SIZE = 8192
        async with aiohttp.ClientSession() as session:
            file_paths = []

            for url in urls:
                # Create unique filename based on URL hash
                file_hash = hashlib.md5(url.encode()).hexdigest()
                parsed_url = urlparse(url)
                _, extension = os.path.splitext(parsed_url.path)
                file_name = file_hash + extension
                file_path = os.path.join(self.temp_dir, file_name)
                
                try:
                    async with session.get(url) as response:
                        if response.status != 200:
                            raise HTTPException(
                                status_code=response.status, 
                                detail=f"Failed to download file: {url}"
                            )
                        
                        # Stream download to avoid memory issues
                        async with aiofiles.open(file_path, 'wb') as f:
                            async for chunk in response.content.iter_chunked(CHUNK_SIZE):
                                await f.write(chunk)
                                del chunk  # Free memory immediately
                    
                    file_paths.append(file_path)
                    
                except Exception as e:
                    # Clean up partial downloads
                    if os.path.exists(file_path):
                        os.remove(file_path)
                    raise

            return self.temp_dir, file_paths
```

### 5. Complete Workflow Example

Here's how these pieces work together for video generation:

```python
async def process_video_generation(user_id: str, story_id: str):
    """Example workflow using temporary URLs"""
    
    # 1. Get metadata
    metadata = await get_metadata_file(user_id, story_id)
    
    # 2. Generate temporary URLs (no new storage created)
    image_urls = await generate_image_urls(metadata)      # 30-min URLs
    voiceover_urls = await generate_voiceover_urls(metadata)  # 30-min URLs
    subtitle_urls = await generate_subtitle_urls(metadata)    # 30-min URLs
    
    # 3. Download files via temporary URLs to local processing
    audio_processor = AudioProcessor()
    temp_dir, image_files = await audio_processor.download_files(image_urls)
    _, voiceover_files = await audio_processor.download_files(voiceover_urls)
    _, subtitle_files = await audio_processor.download_files(subtitle_urls)
    
    # 4. Process files locally
    # ... video generation logic ...
    
    # 5. Clean up temp files (automatic via AudioProcessor.__del__)
    return processed_result
```

## Best Practices

1. **Expiration Times**: 
   - Use shorter durations (15-30 min) for quick transfers
   - Use longer durations (1000 min) for processing tasks
   - Never use excessively long durations that defeat the purpose

2. **Error Handling**: Always check if blobs exist before generating URLs

3. **Memory Management**: 
   - Stream large files instead of loading into memory
   - Clean up temp files after processing
   - Use context managers or cleanup methods

4. **Security**:
   - Only generate URLs for files the user has permission to access
   - Use read-only ("GET") method for temporary access
   - Don't expose signed URLs in logs or error messages

5. **Cost Optimization**:
   - Temporary URLs don't create new storage entries
   - They just provide time-limited access to existing files
   - This avoids storage duplication costs

## Key Differences from Permanent Storage

**Permanent Storage** (user-specific paths):
```python
# Creates new file in user's storage
bucket = storage.bucket(app=firebase_app)
blob = bucket.blob(f"users/{user_id}/stories/story_{story_id}/file.png")
blob.upload_from_string(image_content, content_type='image/png')
```

**Temporary URL** (time-limited access):
```python
# Provides temporary access to existing file
blob = bucket.blob(existing_file_path)
signed_url = blob.generate_signed_url(
    expiration=timedelta(minutes=30),
    method="GET"
)
```

The key insight is that temporary signed URLs are generated from files that already exist in Firebase Storage - they don't create new storage entries but rather provide controlled, time-limited access to existing files.