'use client';

import { AlertCircle, CheckCircle2, Copy } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useState } from 'react';

interface EnvVar {
  key: string;
  description: string;
  isSet: boolean;
}

export function SetupGuide() {
  const [copied, setCopied] = useState<string | null>(null);

  const envVars: EnvVar[] = [
    { key: 'NEXT_PUBLIC_FIREBASE_API_KEY', description: 'Firebase API Key', isSet: !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY },
    { key: 'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN', description: 'Firebase Auth Domain', isSet: !!process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN },
    { key: 'NEXT_PUBLIC_FIREBASE_PROJECT_ID', description: 'Firebase Project ID', isSet: !!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID },
    { key: 'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET', description: 'Firebase Storage Bucket', isSet: !!process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET },
    { key: 'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID', description: 'Firebase Messaging Sender ID', isSet: !!process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID },
    { key: 'NEXT_PUBLIC_FIREBASE_APP_ID', description: 'Firebase App ID', isSet: !!process.env.NEXT_PUBLIC_FIREBASE_APP_ID },
    { key: 'TWILIO_ACCOUNT_SID', description: 'Twilio Account SID', isSet: !!process.env.TWILIO_ACCOUNT_SID },
    { key: 'TWILIO_AUTH_TOKEN', description: 'Twilio Auth Token', isSet: !!process.env.TWILIO_AUTH_TOKEN },
    { key: 'TWILIO_WHATSAPP_NUMBER', description: 'Twilio WhatsApp Number', isSet: !!process.env.TWILIO_WHATSAPP_NUMBER },
    { key: 'TWILIO_API_KEY', description: 'Twilio API Key (optional)', isSet: !!process.env.TWILIO_API_KEY },
  ];

  const allSet = envVars.slice(0, 9).every(v => v.isSet);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(null), 2000);
  };

  if (allSet) return null;

  return (
    <Alert className="mb-6 border-amber-200 bg-amber-50">
      <AlertCircle className="h-4 w-4 text-amber-600" />
      <AlertDescription className="text-amber-800">
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">⚙️ Setup Required</h3>
            <p className="text-sm mb-3">
              Add your Firebase and Twilio credentials to get started. Go to Settings → Vars in the top right to add these environment variables.
            </p>
          </div>

          <Card className="border-amber-200 bg-white">
            <CardHeader>
              <CardTitle className="text-base">Environment Variables Checklist</CardTitle>
              <CardDescription>Copy each variable name and add its value in the project settings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {envVars.map((envVar) => (
                  <div key={envVar.key} className="flex items-center justify-between p-2 rounded hover:bg-gray-50">
                    <div className="flex items-center gap-2 flex-1">
                      {envVar.isSet ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                      )}
                      <div className="text-sm flex-1">
                        <div className="font-mono text-xs">{envVar.key}</div>
                        <div className="text-xs text-gray-600">{envVar.description}</div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(envVar.key)}
                      className="ml-2"
                    >
                      {copied === envVar.key ? (
                        <span className="text-xs text-green-600">✓ Copied</span>
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="text-xs text-amber-700 space-y-1">
            <p>
              <strong>Firebase Setup:</strong> Get credentials from{' '}
              <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" className="underline">
                Firebase Console
              </a>
            </p>
            <p>
              <strong>Twilio Setup:</strong> Get WhatsApp credentials from{' '}
              <a href="https://www.twilio.com/console" target="_blank" rel="noopener noreferrer" className="underline">
                Twilio Console
              </a>
            </p>
          </div>
        </div>
      </AlertDescription>
    </Alert>
  );
}
