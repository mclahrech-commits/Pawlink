const mongoose = require("mongoose");
const Report = require("../models/report.model");
const User = require("../models/user.model");                          // ← NEW
const { createNotification } = require("./notification.controllers");   // ← NEW

const allowedStatuses = ["pending", "reviewed", "resolved", "rejected"];
const allowedCategories = ["user", "pet", "petshop", "listing", "other"];

exports.createReport = async (req, res) => {
  try {
    const {
      reportedUserId,
      category = "user",
      reason,
      details = "",
      targetType = "user",
      targetId = "",
      targetName = "",
    } = req.body || {};

    if (!reportedUserId) {
      return res.status(400).json({
        success: false,
        message: "reportedUserId is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(reportedUserId)) {
      return res.status(400).json({
        success: false,
        message: "reportedUserId must be a valid ObjectId",
      });
    }

    if (!reason || !String(reason).trim()) {
      return res.status(400).json({
        success: false,
        message: "Reason is required",
      });
    }

    const normalizedCategory = allowedCategories.includes(category)
      ? category
      : "other";

    const report = await Report.create({
      reporter: req.user.id,
      reportedUser: reportedUserId,
      category: normalizedCategory,
      reason: String(reason).trim(),
      details: String(details || "").trim(),
      targetType: String(targetType || "user").trim(),
      targetId: String(targetId || "").trim(),
      targetName: String(targetName || "").trim(),
    });

    // ── NEW: Notify all admins about the new report ──
    try {
      const admins = await User.find({ role: "admin" }).select("_id").lean();
      if (admins && admins.length > 0) {
        const reasonPreview = String(reason).trim();
        await Promise.all(
          admins.map((admin) =>
            createNotification(
              admin._id,
              "report",
              "New Report Submitted",
              `A new ${normalizedCategory} report has been received. Reason: ${reasonPreview.substring(0, 120)}${reasonPreview.length > 120 ? "..." : ""}`
            )
          )
        );
      }
    } catch (notifErr) {
      console.error("Failed to notify admins about new report:", notifErr);
      // Non-blocking: report is still created even if notifications fail
    }

    res.status(201).json({
      success: true,
      message: "Report submitted successfully",
      data: report,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to submit report",
    });
  }
};

exports.getAdminReports = async (req, res) => {
  try {
    const {
      status,
      category,
      user,
      search,
      page = 1,
      limit = 100,
    } = req.query;

    const query = {};

    if (status && allowedStatuses.includes(status)) {
      query.status = status;
    }

    if (category && allowedCategories.includes(category)) {
      query.category = category;
    }

    if (user) {
      query.reportedUser = user;
    }

    if (search && String(search).trim()) {
      const pattern = new RegExp(String(search).trim(), "i");
      query.$or = [
        { reason: pattern },
        { details: pattern },
        { targetName: pattern },
      ];
    }

    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 200);
    const skip = (parsedPage - 1) * parsedLimit;

    const [reports, total] = await Promise.all([
      Report.find(query)
        .populate("reporter", "_id name email image role")
        .populate("reportedUser", "_id name email image role")
        .populate("reviewedBy", "_id name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parsedLimit),
      Report.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: reports,
      pagination: {
        currentPage: parsedPage,
        totalPages: Math.ceil(total / parsedLimit) || 1,
        totalRecords: total,
        limit: parsedLimit,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch reports",
    });
  }
};

exports.updateReportStatus = async (req, res) => {
  try {
    const { status, adminNote = "" } = req.body || {};

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const updates = {
      status,
      adminNote: String(adminNote || "").trim(),
      reviewedBy: req.user.id,
      reviewedAt: new Date(),
    };

    const report = await Report.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    })
      .populate("reporter", "_id name email image role")
      .populate("reportedUser", "_id name email image role")
      .populate("reviewedBy", "_id name email");

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Report status updated",
      data: report,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update report",
    });
  }
};