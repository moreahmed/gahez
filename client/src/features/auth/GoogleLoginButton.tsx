import { useEffect } from 'react';

interface GoogleLoginButtonProps {
  onSuccess: (idToken: string) => void;
}

const GOOGLE_CLIENT_ID = '95702205905-fr389s3p13uah303bmlufajpp42f1nuq.apps.googleusercontent.com';

declare global {
  interface Window {
    google: typeof google;
  }

  namespace google {
    namespace accounts.id {
      interface CredentialResponse {
        credential: string;
        select_by: string;
      }

      function initialize(config: {
        client_id: string;
        callback: (response: CredentialResponse) => void;
      }): void;

      function renderButton(
        parent: HTMLElement,
        options: {
          theme?: 'outline' | 'filled_blue' | 'filled_black';
          size?: 'small' | 'medium' | 'large';
          type?: 'standard' | 'icon';
        }
      ): void;

      function prompt(): void;
    }
  }
}

const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({ onSuccess }) => {
  useEffect(() => {
    if (window.google && window.google.accounts.id) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
      });

      window.google.accounts.id.renderButton(
        document.getElementById('google-signin-btn') as HTMLElement,
        {
          theme: 'outline',
          size: 'large',
        }
      );

      window.google.accounts.id.prompt();
    }
  }, []);

  const handleCredentialResponse = (response: google.accounts.id.CredentialResponse) => {
    onSuccess(response.credential);
  };

  return <div id="google-signin-btn"></div>;
};

export default GoogleLoginButton;
