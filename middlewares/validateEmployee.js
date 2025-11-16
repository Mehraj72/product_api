module.exports = (req, res, next) => {
  const { name, department, salary } = req.body;

  if (!name || !department || !salary) {
    return res.status(400).json({ error: "Name, department, and salary are required" });
  }
  next();
};
