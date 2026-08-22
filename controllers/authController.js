const { supabase, createSupabaseClient } = require("../config/supabase");

const validateCredentials = (email, password) => {
    if (!email || !password || String(email).trim() === "" || String(password).trim() === "") {
        return false;
    }

    return true;
};

const signUp = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!validateCredentials(email, password)) {
            return res.status(400).json({
                error: "Email and password are required"
            });
        }

        const { data, error } = await supabase.auth.signUp({
            email: String(email).trim(),
            password: String(password)
        });

        if (error) {
            return res.status(400).json({
                error: error.message
            });
        }

        return res.status(201).json({
            user: data.user,
            session: data.session
                ? {
                    access_token: data.session.access_token,
                    refresh_token: data.session.refresh_token,
                    expires_in: data.session.expires_in,
                    token_type: data.session.token_type
                }
                : null
        });
    } catch (err) {
        return next(err);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!validateCredentials(email, password)) {
            return res.status(400).json({
                error: "Email and password are required"
            });
        }

        const { data, error } = await supabase.auth.signInWithPassword({
            email: String(email).trim(),
            password: String(password)
        });

        if (error || !data.session) {
            return res.status(401).json({
                error: "Invalid login credentials"
            });
        }

        return res.status(200).json({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
            expires_in: data.session.expires_in,
            token_type: data.session.token_type,
            user: {
                id: data.user.id,
                email: data.user.email,
                created_at: data.user.created_at
            }
        });
    } catch (err) {
        return next(err);
    }
};

const logout = async (req, res, next) => {
    try {
        const client = createSupabaseClient(req.accessToken);
        const { error } = await client.auth.signOut();

        if (error) {
            return res.status(400).json({
                error: error.message
            });
        }

        return res.sendStatus(204);
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    signUp,
    login,
    logout
};
