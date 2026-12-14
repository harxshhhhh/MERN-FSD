const Request = require("../model/requestSchema");

const safePopulate = [
  { path: "user", select: "name email role" },
  { path: "reviewedBy", select: "name email" }
];

exports.createRequest = data => Request.create(data);
exports.getMyRequests = user => Request.find({ user }).sort({ createdAt: -1 });
exports.getAllRequests = () => Request.find().populate(safePopulate).sort({ createdAt: -1 });
exports.getRequest = id => Request.findById(id).populate(safePopulate);
exports.getUserRequests = user => Request.find({ user }).sort({ createdAt: -1 });

exports.updateRequest = async (doc, data) => {
  Object.assign(doc, data);
  return doc.save();
};

exports.deleteUserRequests = user => Request.deleteMany({ user });
