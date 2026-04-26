const User = require("../models/user.model");

const trackProfileVisit = async (req, res) => {
  try {
    const { shopId } = req.params;
    const viewerId = req.user?.id;

    if (viewerId && viewerId === shopId) {
      return res
        .status(200)
        .json({ success: true, message: "Own view not counted" });
    }

    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    const userExists = await User.exists({ _id: shopId });
    if (!userExists) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Atomic increment on existing month entry — no read-modify-write race condition
    const updated = await User.findOneAndUpdate(
      { _id: shopId, "visitHistory.month": currentMonth },
      {
        $inc: { "visitHistory.$.count": 1 },
        $set: { "visitHistory.$.lastUpdated": now },
      },
      { new: true, select: "monthlyVisits visitHistory" },
    );

    // Month entry didn't exist yet — push new one atomically
    if (!updated) {
      const newEntry = await User.findByIdAndUpdate(
        shopId,
        {
          $push: {
            visitHistory: { month: currentMonth, count: 1, lastUpdated: now },
          },
        },
        { new: true, select: "monthlyVisits visitHistory" },
      );

      const currentMonthVisits =
        newEntry.visitHistory.find((h) => h.month === currentMonth)?.count || 1;

      return res.status(200).json({
        success: true,
        monthlyVisits: currentMonthVisits,
        totalHistory: newEntry.visitHistory,
      });
    }

    const currentMonthVisits =
      updated.visitHistory.find((h) => h.month === currentMonth)?.count || 0;

    res.status(200).json({
      success: true,
      monthlyVisits: currentMonthVisits,
      totalHistory: updated.visitHistory,
    });
  } catch (err) {
    console.error("trackProfileVisit error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

const getVisitStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select(
      "monthlyVisits visitHistory totalAdoptions rating",
    );

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const totalVisits = user.visitHistory.reduce((sum, h) => sum + h.count, 0);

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
