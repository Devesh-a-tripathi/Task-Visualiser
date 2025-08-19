import json
import boto3
import os

def lambda_handler(event, context):
    """
    Handles the incoming request from API Gateway,
    sends the user's tasks to Amazon Bedrock,
    and returns the AI-generated roadmap in JSON format.
    """
    
    # Add debugging to see what we're receiving
    print(f"Received event: {json.dumps(event)}")
    print(f"Event keys: {list(event.keys())}")
    
    # 1. Parse the input from the user with more robust error handling
    try:
        # Handle different API Gateway integration types
        if 'body' in event:
            # Lambda Proxy Integration
            request_body_string = event['body'] or '{}'
            print(f"Using event.body: {request_body_string}")
        elif 'taskInput' in event:
            # Direct integration
            user_tasks = event['taskInput']
            print(f"Direct taskInput found: {user_tasks}")
        else:
            # Fallback - treat entire event as the body
            request_body_string = json.dumps(event)
            print(f"Using entire event as body: {request_body_string}")
        
        # Parse the body if we have it as a string
        if 'user_tasks' not in locals():
            body = json.loads(request_body_string)
            print(f"Parsed body: {body}")
            user_tasks = body.get('taskInput')
        
        if not user_tasks:
            raise ValueError('taskInput not found in request body.')
            
        print(f"Final user_tasks: {user_tasks}")
        
    except (json.JSONDecodeError, ValueError) as e:
        print(f"Error parsing request body: {e}")
        return {
            'statusCode': 400,
            'body': json.dumps({'error': f"Invalid request body or missing taskInput. Details: {str(e)}"}),
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'OPTIONS,POST',
                'Access-Control-Allow-Headers': 'Content-Type',
            }
        }
    
    # 2. Define the prompt for the AI model
    prompt_template = f"""
    You are a task management and visualization expert. A user will provide a comma-separated list of tasks. Your goal is to logically sequence these tasks and format them into a chronological roadmap.
    The output MUST be a single, valid JSON array of objects. Do NOT include any text before or after the JSON. Do not include any explanation or markdown formatting like `json` or ```.
    Each object in the array should represent a task and MUST have the following keys:
    - "taskName": A concise summary of the task.
    - "priority": Use "high", "medium", or "low" based on importance and urgency.
    - "suggestedTime": An estimated time to complete the task (e.g., "1 hour", "30 minutes").
    - "dependencies": An array of tasks that must be completed before this one.
    Here is the user's input:
    {user_tasks}
    Example of expected output for 'bug fix, presentation, client meeting prep':
    [
      {{"taskName": "Bug Fix", "priority": "high", "suggestedTime": "1 hour", "dependencies": []}},
      {{"taskName": "Client Meeting Prep", "priority": "medium", "suggestedTime": "2 hours", "dependencies": ["Bug Fix"]}},
      {{"taskName": "Presentation", "priority": "low", "suggestedTime": "1 hour", "dependencies": ["Client Meeting Prep"]}}
    ]
    Now, provide the JSON output for the given input.
    """
    
    # 3. Call Amazon Bedrock to get the AI-generated response
    try:
        # Initialize the Bedrock client
        bedrock_runtime = boto3.client(
            service_name='bedrock-runtime',
            region_name='us-east-1'
        )
        
        # The model ID for Claude 3 Sonnet
        model_id = 'anthropic.claude-3-sonnet-20240229-v1:0'
        
        # Define the request body for the Bedrock API
        request_body = {
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 1024,
            "messages": [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": prompt_template}
                    ]
                }
            ]
        }
        
        # Invoke the Bedrock model
        response = bedrock_runtime.invoke_model(
            body=json.dumps(request_body),
            modelId=model_id,
            accept='application/json',
            contentType='application/json'
        )
        
        # Parse the response from the model
        response_body = json.loads(response.get('body').read())
        ai_response_text = response_body['content'][0]['text']
        
        # Clean up any extra text or markdown formatting
        if '```json' in ai_response_text:
            ai_response_text = ai_response_text.replace('```json', '').replace('```', '')
        
        # Strip whitespace
        ai_response_text = ai_response_text.strip()
        
        print(f"AI Response: {ai_response_text}")
        
    except Exception as e:
        print(f"Error calling Bedrock: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({'error': f"Failed to generate roadmap. Details: {str(e)}"}),
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'OPTIONS,POST',
                'Access-Control-Allow-Headers': 'Content-Type',
            }
        }
    
    # 4. Return the AI-generated JSON
    return {
        'statusCode': 200,
        'body': ai_response_text,
        'headers': {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'OPTIONS,POST',
            'Access-Control-Allow-Headers': 'Content-Type',
        }
    }