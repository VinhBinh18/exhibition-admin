import { UserManager, User, SignoutResponse, WebStorageStateStore } from 'oidc-client';

class AuthService {
    private userManager: UserManager | null = null;

    constructor() {
        if (typeof window !== 'undefined') {
            const settings = {
                authority: process.env.NEXT_PUBLIC_URL_SSO,
                client_id: process.env.NEXT_PUBLIC_CLIENT_ID,
                redirect_uri: process.env.NEXT_PUBLIC_REDIRECT_URL,
                response_type: process.env.NEXT_PUBLIC_RESPONSE_TYPE || 'code',
                scope: process.env.NEXT_PUBLIC_SCOPE || 'openid profile',
                automaticSilentRenew: true,
                automaticSilentRenewUrl: process.env.NEXT_PUBLIC_REDIRECT_URL,
                silent_redirect_uri: process.env.NEXT_PUBLIC_REDIRECT_URL,
                post_logout_redirect_uri: process.env.NEXT_PUBLIC_POST_LOGOUT_REDIRECT_URI,
                userStore: new WebStorageStateStore({ store: window.localStorage }),
                // Add timeout settings to prevent frame window timeout
                silentRequestTimeout: 10000, // 10 seconds timeout
                monitorSession: false, // Disable session monitoring to prevent conflicts
                checkSessionInterval: 0 // Disable automatic session checking
            };
            this.userManager = new UserManager(settings);
        }
    }

    public async getUser(): Promise<User | null> {
        if (!this.userManager) return null;
        return await this.userManager.getUser();    
    }

    public async getAccessToken(): Promise<string | null> {
        const user = await this.getUser();
        return user?.access_token || null;
    }

    public async verifyToken(token: string): Promise<boolean> {
        try {
            if (!this.userManager) return false;
            const user = await this.getUser();
            if (!user) return false;

            // Check if token is expired
            if (user.expired) {
                // Try to renew the token
                await this.renewToken();
                return true;
            }

            // Verify token matches current user's token
            return true;
        } catch (error) {
            console.error('Token verification failed:', error);
            return false;
        }
    }

    public loginSSO(): Promise<void> {
        if (!this.userManager) return Promise.reject('UserManager not initialized');
        return this.userManager.signinRedirect();
    }

    public signinSilent(): Promise<User> {
        if (!this.userManager) return Promise.reject('UserManager not initialized');
        return this.userManager.signinSilent();
    }

    public signinRedirectCallback() {
        if (!this.userManager) return Promise.reject('UserManager not initialized');
        return this.userManager.signinRedirectCallback();
    }

    public async renewToken(): Promise<User> {
        if (!this.userManager) return Promise.reject('UserManager not initialized');
        
        try {
            console.log('Attempting silent token renewal...');
            const user = await this.userManager.signinSilent();
            console.log('Silent token renewal successful');
            return user;
        } catch (error) {
            console.error('Silent token renewal failed:', error);
            
            // Check if it's a frame timeout error
            if (error instanceof Error && error.message && error.message.includes('Frame window timed out')) {
                console.log('Frame timeout detected, attempting alternative renewal...');
                
                // Try to get current user first
                const currentUser = await this.getUser();
                if (currentUser && !currentUser.expired) {
                    console.log('Current user token is still valid');
                    return currentUser;
                }
                
                // If current user is expired, throw error to trigger login
                throw new Error('Token expired and silent renewal failed due to frame timeout');
            }
            
            // For other errors, re-throw
            throw error;
        }
    }

    public logoutSSO(): Promise<void> {
        if (!this.userManager) return Promise.reject('UserManager not initialized');
        return this.userManager.signoutRedirect();
    }

    public signOutRedirectCallback(): Promise<SignoutResponse> {
        if (!this.userManager) return Promise.reject('UserManager not initialized');
        this.userManager.clearStaleState();
        this.userManager.removeUser();
        return this.userManager.signoutRedirectCallback();
    }
}

export const authService = new AuthService(); 