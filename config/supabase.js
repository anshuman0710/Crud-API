const { createClient } = require("@supabase/supabase-js");
const dotenv = require("dotenv");

dotenv.config();

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
    throw new Error("SUPABASE_URL and SUPABASE_KEY environment variables are required");
}

const createSupabaseClient = (accessToken) => {
    const options = {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    };

    if (accessToken) {
        options.global = {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        };
    }

    return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, options);
};

const supabase = createSupabaseClient();

module.exports = {
    supabase,
    createSupabaseClient
};
