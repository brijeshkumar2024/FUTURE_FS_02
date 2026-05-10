const express = require('express');
const { body, param, validationResult } = require('express-validator');
const Lead = require('../models/Lead');
const { protect } = require('../middleware/auth');

const router = express.Router();

const STATUS = ['New', 'Contacted', 'Converted'];
const SOURCES = ['Website', 'LinkedIn', 'Referral', 'Cold Call', 'Other'];

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
  }
  next();
};

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '10', 10), 1), 100);
    const skip = (page - 1) * limit;
    const query = (req.query.search || '').trim();
    const status = (req.query.status || 'All').trim();
    const sortBy = ['name', 'email', 'status', 'source', 'createdAt'].includes(req.query.sortBy) ? req.query.sortBy : 'createdAt';
    const sortDir = req.query.sortDir === 'asc' ? 1 : -1;

    const filter = {};
    if (status !== 'All') {
      filter.status = status;
    }
    if (query) {
      filter.$or = [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { phone: { $regex: query, $options: 'i' } }
      ];
    }

    const [data, total] = await Promise.all([
      Lead.find(filter).sort({ [sortBy]: sortDir }).skip(skip).limit(limit),
      Lead.countDocuments(filter)
    ]);

    return res.json({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(Math.ceil(total / limit), 1)
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').optional().isString(),
    body('source').optional().isIn(SOURCES),
    body('status').optional().isIn(STATUS)
  ],
  handleValidation,
  async (req, res) => {
    try {
      const lead = await Lead.create(req.body);
      return res.status(201).json(lead);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid lead id'),
    body('name').optional().trim().notEmpty(),
    body('email').optional().isEmail(),
    body('phone').optional().isString(),
    body('source').optional().isIn(SOURCES),
    body('status').optional().isIn(STATUS)
  ],
  handleValidation,
  async (req, res) => {
    try {
      const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!lead) {
        return res.status(404).json({ message: 'Lead not found' });
      }

      return res.json(lead);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid lead id')],
  handleValidation,
  async (req, res) => {
    try {
      const lead = await Lead.findByIdAndDelete(req.params.id);
      if (!lead) {
        return res.status(404).json({ message: 'Lead not found' });
      }

      return res.json({ message: 'Lead deleted' });
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

router.post(
  '/:id/notes',
  [param('id').isMongoId().withMessage('Invalid lead id'), body('text').trim().notEmpty().withMessage('Note text is required')],
  handleValidation,
  async (req, res) => {
    try {
      const lead = await Lead.findById(req.params.id);
      if (!lead) {
        return res.status(404).json({ message: 'Lead not found' });
      }

      lead.notes.unshift({ text: req.body.text });
      await lead.save();
      return res.json(lead);
    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  }
);

module.exports = router;
