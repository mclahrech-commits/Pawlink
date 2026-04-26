const User = require("../models/user.model");

// Track profile visit
const trackProfileVisit = async (req, res) => {
  try {
    const { shopId } = req.params;
    const viewerId = req.user?.id; // Optional: track who viewed (null for guests)

    // Don't count own views
    if (viewerId && viewerId === shopId) {
      return res.status(200).json({ success: true, message: "Own view not counted" });
    }

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    const user = await User.findById(shopId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Check if we have an entry for this month
    const monthEntry = user.visitHistory.find((h) => h.month === currentMonth);

    if (monthEntry) {
      monthEntry.count += 1;
      monthEntry.lastUpdated = now;
    } else {
      // New month - add to history
      user.visitHistory.push({
        month: currentMonth,
        count: 1,
        lastUpdated: now,
      });
    }

    // Update monthlyVisits (current month only)
    user.monthlyVisits = user.visitHistory.find((h) => h.month === currentMonth)?.count || 0;

    await user.save();

    res.status(200).json({ 
      success: true, 
      monthlyVisits: user.monthlyVisits,
      totalHistory: user.visitHistory 
    });
  } catch (err) {
    console.error("trackProfileVisit error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get visit stats (for shop owner)
const getVisitStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select("monthlyVisits visitHistory totalAdoptions rating");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Calculate total visits
    const totalVisits = user.visitHistory.reduce((sum, h) => sum + h.count, 0);

    // Get last 6 months for chart
    const last6Months = [...user.visitHistory]
      .sort((a, b) => b.month.localeCompare(a.month))
      .slice(0, 6)
      .reverse();

    res.status(200).json({
      success: true,
      data: {
        currentMonth: user.monthlyVisits,
        totalVisits,
        totalAdoptions: user.totalAdoptions || 0,
        rating: user.rating || 0,
        history: last6Months,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  trackProfileVisit,
  getVisitStats,
};