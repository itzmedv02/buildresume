import { supabase } from '../config/db.js';

export const protect = async (req, res, next) => {
  try {
    let token = req.headers.authorization;

    if (!token || !token.startsWith('Bearer')) {
      return res.status(401).json({ message: 'Not authorized, no token found' });
    }

    token = token.split(' ')[1];

    // Verify the JWT with Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ message: 'Token failed or user not found' });
    }

    // Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    req.user = profile;
    req.user.token = token;
    next();
  } catch (error) {
    res.status(401).json({
      message: 'Authentication failed',
      error: error.message,
    });
  }
};
