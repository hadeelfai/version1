import { useState, useEffect } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('rala_user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (err) {
        localStorage.removeItem('rala_user');
      }
    }
  }, []);

  // Sign in function
  const signIn = async (credentials) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock authentication logic
      if (credentials.email && credentials.password) {
        const userData = {
          id: Date.now(),
          name: credentials.name || 'User',
          email: credentials.email,
          phone: credentials.phone || '',
          verified: true,
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(credentials.name || 'User')}&background=3b82f6&color=fff`,
          createdAt: new Date().toISOString(),
          preferences: {
            language: 'en',
            currency: 'SAR',
            notifications: true
          }
        };

        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem('rala_user', JSON.stringify(userData));
        
        return userData;
      } else {
        throw new Error('Invalid credentials');
      }
    } catch (err) {
      setError(err.message || 'Sign in failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Sign up function
  const signUp = async (userData) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Validate required fields
      if (!userData.email || !userData.password || !userData.name) {
        throw new Error('Please fill in all required fields');
      }

      if (userData.password.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }

      const newUser = {
        id: Date.now(),
        name: userData.name,
        email: userData.email,
        phone: userData.phone || '',
        verified: false, // Would be verified through email/SMS
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=3b82f6&color=fff`,
        createdAt: new Date().toISOString(),
        preferences: {
          language: 'en',
          currency: 'SAR',
          notifications: true
        },
        stats: {
          itemsListed: 0,
          itemsRented: 0,
          earnings: 0,
          rating: 0,
          reviews: 0
        }
      };

      setUser(newUser);
      setIsAuthenticated(true);
      localStorage.setItem('rala_user', JSON.stringify(newUser));
      
      return newUser;
    } catch (err) {
      setError(err.message || 'Sign up failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Sign out function
  const signOut = () => {
    setUser(null);
    setIsAuthenticated(false);
    setError(null);
    localStorage.removeItem('rala_user');
  };

  // Update user profile
  const updateProfile = async (updates) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));

      const updatedUser = {
        ...user,
        ...updates,
        updatedAt: new Date().toISOString()
      };

      setUser(updatedUser);
      localStorage.setItem('rala_user', JSON.stringify(updatedUser));
      
      return updatedUser;
    } catch (err) {
      setError(err.message || 'Profile update failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Change password
  const changePassword = async (currentPassword, newPassword) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (newPassword.length < 8) {
        throw new Error('New password must be at least 8 characters long');
      }

      // In a real app, this would verify the current password
      // For now, we'll just simulate success
      return true;
    } catch (err) {
      setError(err.message || 'Password change failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Verify email/phone
  const verifyContact = async (type, code) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock verification
      if (code === '123456') {
        const updatedUser = {
          ...user,
          verified: true,
          verifiedAt: new Date().toISOString()
        };

        setUser(updatedUser);
        localStorage.setItem('rala_user', JSON.stringify(updatedUser));
        
        return true;
      } else {
        throw new Error('Invalid verification code');
      }
    } catch (err) {
      setError(err.message || 'Verification failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Send verification code
  const sendVerificationCode = async (type) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock sending verification code
      console.log(`Verification code sent via ${type}`);
      return true;
    } catch (err) {
      setError(err.message || 'Failed to send verification code');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (email) => {
    setLoading(true);
    setError(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock password reset
      console.log(`Password reset link sent to ${email}`);
      return true;
    } catch (err) {
      setError(err.message || 'Password reset failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Clear error
  const clearError = () => {
    setError(null);
  };

  return {
    // State
    user,
    loading,
    error,
    isAuthenticated,

    // Actions
    signIn,
    signUp,
    signOut,
    updateProfile,
    changePassword,
    verifyContact,
    sendVerificationCode,
    resetPassword,
    clearError
  };
};