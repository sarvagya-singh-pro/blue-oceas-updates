import os
import re

app_dir = 'app'

for root, dirs, files in os.walk(app_dir):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            file_path = os.path.join(root, file)
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            if 'verifySession' in content:
                # Remove import { verifySession } from '@/lib/auth';
                content = re.sub(r"import\s*{\s*verifySession\s*}\s*from\s*'@/lib/auth';\n?", '', content)
                
                # Replace session checks with Clerk auth check
                content = re.sub(r"const\s+session\s*=\s*await\s+verifySession\(\);\s*\n\s*if\s*\(!session\)\s*redirect\('/login'\);", "const { userId } = await auth();\n  if (!userId) redirect('/login');", content)
                
                # Add import { auth } from '@clerk/nextjs/server' if it's not there and auth() is used
                if 'auth()' in content and 'import { auth }' not in content:
                    content = "import { auth } from '@clerk/nextjs/server';\n" + content
                
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"Updated {file_path}")

