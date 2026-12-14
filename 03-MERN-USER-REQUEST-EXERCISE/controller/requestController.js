const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const service = require("../service/requestServices");

const editable = ["loanType", "amount", "tenureMonths", "purpose"];

function invalidId(id) {
  return !mongoose.isValidObjectId(id);
}

function error(res, status, message) {
  return res.status(status).json({ success: false, message });
}

function validationErrors(err) {
  return Object.values(err.errors || {}).map(e => e.message);
}

exports.create = async (req, res, next) => {
  try {
    const data = {
      user: req.user._id,
      loanType: req.body.loanType,
      amount: req.body.amount,
      tenureMonths: req.body.tenureMonths,
      purpose: req.body.purpose
    };
    const doc = await service.createRequest(data);
    res.status(201).json({ success: true, message: "Request created successfully", data: doc });
  } catch (e) {
    if (e.name === "ValidationError") return res.status(400).json({ success: false, message: "Validation failed", errors: validationErrors(e) });
    next(e);
  }
};

exports.mine = async (req, res, next) => {
  try {
    const data = await service.getMyRequests(req.user._id);
    res.json({ success: true, message: "Requests fetched successfully", count: data.length, data });
  } catch (e) { next(e); }
};

exports.all = async (req, res, next) => {
  try {
    const data = await service.getAllRequests();
    res.json({ success: true, message: "Requests fetched successfully", count: data.length, data });
  } catch (e) { next(e); }
};

exports.one = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (invalidId(id)) return error(res, 400, "Invalid request id");
    const doc = await service.getRequest(id);
    if (!doc) return error(res, 404, "Request not found");
    if (req.user.role !== "ADMIN" && !doc.user?._id.equals(req.user._id))
      return error(res, 403, "Access denied: you can only access your own requests");
    res.json({ success: true, message: "Request fetched successfully", data: doc });
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (invalidId(id)) return error(res, 400, "Invalid request id");
    const doc = await Request.findById(id);
    if (!doc) return error(res, 404, "Request not found");
    if (!doc.user.equals(req.user._id)) return error(res, 403, "Access denied: only the owner can edit or cancel this request");
    if (doc.status !== "PENDING") return error(res, 409, `Request is already ${doc.status} and cannot be changed`);
    const keys = Object.keys(req.body || {});
    if (keys.some(k => !editable.includes(k))) return error(res, 400, "Only loanType, amount, tenureMonths and purpose can be edited");
    if (!keys.length) return error(res, 400, "No fields provided to update");
    try {
      await service.updateRequest(doc, Object.fromEntries(keys.map(k => [k, req.body[k]])));
    } catch (e) {
      if (e.name === "ValidationError") return res.status(400).json({ success: false, message: "Validation failed", errors: validationErrors(e) });
      throw e;
    }
    res.json({ success: true, message: "Request updated successfully", data: doc });
  } catch (e) { next(e); }
};

exports.cancel = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (invalidId(id)) return error(res, 400, "Invalid request id");
    const doc = await Request.findById(id);
    if (!doc) return error(res, 404, "Request not found");
    if (!doc.user.equals(req.user._id)) return error(res, 403, "Access denied: only the owner can edit or cancel this request");
    if (doc.status !== "PENDING") return error(res, 409, `Request is already ${doc.status} and cannot be changed`);
    doc.status = "CANCELLED";
    await doc.save();
    res.json({ success: true, message: "Request cancelled successfully", data: doc });
  } catch (e) { next(e); }
};

exports.decide = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (invalidId(id)) return error(res, 400, "Invalid request id");
    const doc = await Request.findById(id);
    if (!doc) return error(res, 404, "Request not found");
    if (doc.status !== "PENDING") return error(res, 409, `Request is already ${doc.status} and cannot be changed`);
    const { status, remarks = "" } = req.body || {};
    if (!["APPROVED", "REJECTED"].includes(status)) return error(res, 400, "Status must be APPROVED or REJECTED");
    if (status === "REJECTED" && !String(remarks).trim()) return error(res, 400, "Remarks are required when rejecting a request");
    if (String(remarks).length > 300) return error(res, 400, "Remarks cannot exceed 300 characters");
    doc.status = status;
    doc.remarks = String(remarks).trim();
    doc.reviewedBy = req.user._id;
    doc.reviewedAt = new Date();
    await doc.save();
    res.json({ success: true, message: status === "APPROVED" ? "Request approved successfully" : "Request rejected successfully", data: doc });
  } catch (e) { next(e); }
};
