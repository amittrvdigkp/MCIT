const express = require('express');
const router = express.Router();
const {
  createIDCard,
  getIDCards,
  getIDCardById,
  updateIDCard,
  bulkGenerateIDCards,
  reportLostCard,
  renewIDCard,
  generateIDCardPDF
} = require('../controllers/idCard');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .post(protect, authorize('branch_admin', 'super_admin'), createIDCard)
  .get(protect, getIDCards);

router.route('/:id')
  .get(protect, getIDCardById)
  .put(protect, authorize('branch_admin', 'super_admin'), updateIDCard);

router.post('/bulk', protect, authorize('branch_admin', 'super_admin'), bulkGenerateIDCards);
router.post('/:id/report-lost', protect, reportLostCard);
router.post('/:id/renew', protect, authorize('branch_admin', 'super_admin'), renewIDCard);
router.get('/:id/pdf', protect, generateIDCardPDF);

module.exports = router;
