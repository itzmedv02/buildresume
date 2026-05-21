import { supabase, supabaseAdmin } from '../config/db.js';

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer')) {
      return res.status(401).json({ message: 'Not authorized, no token found' });
    }

    const token = authHeader.split(' ')[1];

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return res.status(401).json({ message: 'Token failed or user not found' });
    }

    let { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile) {
      const name = user.user_metadata?.name || user.email?.split('@')[0] || 'User';
      const { data: newProfile } = await supabaseAdmin
        .from('profiles')
        .insert([{ id: user.id, name, email: user.email }])
        .select()
        .maybeSingle();
      profile = newProfile;
    }

    req.user = profile || { id: user.id, name: user.email?.split('@')[0] || 'User', email: user.email };
    req.user.token = token;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    res.status(401).json({ message: 'Authentication failed' });
  }
};
