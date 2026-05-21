import { supabase, supabaseAdmin } from '../config/db.js';

// REGISTER USER
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
      },
    });

    if (authError) {
      console.error('Auth signup error:', authError);
      if (authError.message.includes('already registered')) {
        return res.status(400).json({ message: 'User already exists' });
      }
      return res.status(400).json({ message: authError.message });
    }

    if (!authData.user) {
      return res.status(500).json({ message: 'Failed to create user. Email confirmation may be required.' });
    }

    const userId = authData.user.id;

    // Auto-confirm the user using admin API
    const { error: confirmError } = await supabaseAdmin.auth.admin.updateUserById(
      userId,
      { email_confirm: true }
    );

    if (confirmError) {
      console.error('Auto-confirm error (non-fatal):', confirmError.message);
    }

    // Upsert profile using admin client (bypasses RLS + triggers)
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({ id: userId, name, email }, { onConflict: 'id' });

    if (profileError) {
      console.error('Profile upsert error:', profileError.message);
    }

    // Short wait for trigger consistency
    await new Promise(r => setTimeout(r, 300));

    // Sign in to get session token
    const { data: sessionData, error: sessionError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (sessionError) {
      console.error('Sign-in after register error:', sessionError.message);
      return res.status(200).json({
        _id: userId,
        name,
        email,
        message: 'Account created. Please log in.',
        needsLogin: true,
      });
    }

    res.status(201).json({
      _id: userId,
      name,
      email,
      token: sessionData.session.access_token,
    });
  } catch (error) {
    console.error('Register catch block:', error);
    res.status(500).json({
      message: error.message || 'Server error during registration',
    });
  }
};

// LOGIN USER
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    let { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .maybeSingle();

    if (!profile) {
      const name = authData.user.user_metadata?.name || email.split('@')[0];
      const { data: newProfile } = await supabaseAdmin
        .from('profiles')
        .insert([{ id: authData.user.id, name, email }])
        .select()
        .maybeSingle();
      profile = newProfile;
    }

    res.status(200).json({
      _id: authData.user.id,
      name: profile?.name || authData.user.user_metadata?.name || '',
      email: authData.user.email,
      token: authData.session.access_token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      message: 'Server error during login',
    });
  }
};

// GET USER PROFILE
export const getUserProfile = async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};
