const getPublicInfo = (req, res) => {
    res.status(200).json({
        message: "Welcome stranger! This info is public."
    });
};

const getProtectedProfile = (req, res) => {
    res.status(200).json({
        id: req.user.id,
        email: req.user.email,
        created_at: req.user.created_at
    });
};

const getProtectedDashboard = (req, res) => {
    res.status(200).json({
        message: "Welcome to your protected dashboard",
        user: {
            id: req.user.id,
            email: req.user.email
        }
    });
};

module.exports = {
    getPublicInfo,
    getProtectedProfile,
    getProtectedDashboard
};
