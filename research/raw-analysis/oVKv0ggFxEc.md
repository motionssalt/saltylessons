# Analysis unavailable

Analyzer output:

```
Starting video analysis...
Submitting video analysis task...
Task submitted (ID: video-analysis-e5d34c4d-4e33-4e34-beb8-8c8bf7366da8)
[5s] Status: Analysis failed
Error: analysis failed: analysis failed: activity error (type: ActivityAnalyzeVideo, scheduledEventID: 5, startedEventID: 6, identity: 38@vida-bizserver-media-5cd7597fb-rmhxl@): LLM Router returned status 400: {"error":{"type":"invalid_request_error","message":"StatusCode: 403: Error 403, Message: The caller does not have permission, Status: PERMISSION_DENIED, Details: []","code":"11118","retry_able":true}} (type: LLM_CLIENT_ERROR, retryable: false): LLM Router returned status 400: {"error":{"type":"invalid_request_error","message":"StatusCode: 403: Error 403, Message: The caller does not have permission, Status: PERMISSION_DENIED, Details: []","code":"11118","retry_able":true}}
Usage:
  manus-analyze-video <video_url_or_path> <prompt> [flags]

Examples:
  manus-analyze-video "https://www.youtube.com/watch?v=xxx" "summarize the key points"
  manus-analyze-video "/path/to/video.mp4" "describe what happens in this video"

Flags:
  -h, --help      help for manus-analyze-video
  -v, --version   version for manus-analyze-video


```
