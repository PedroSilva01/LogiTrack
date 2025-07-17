// Mock implementation of useAuth
const mockSession = {
  user: {
    id: 'test-user-id',
    email: 'test@example.com',
    user_metadata: {
      full_name: 'Test User',
    },
  },
  access_token: 'test-access-token',
};

export const useAuth = () => ({
  session: null, // Default to not authenticated
  signIn: jest.fn().mockResolvedValue({ data: mockSession, error: null }),
  signUp: jest.fn().mockResolvedValue({ data: mockSession, error: null }),
  signOut: jest.fn().mockResolvedValue({ error: null }),
  resetPassword: jest.fn().mockResolvedValue({ error: null }),
  updateUser: jest.fn().mockResolvedValue({ data: mockSession, error: null }),
  loading: false,
  error: null,
});
