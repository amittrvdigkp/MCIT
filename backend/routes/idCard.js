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
const { protect, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/permissions');

router.route('/')
  .post(protect, requirePermission(PERMISSIONS.IDCARDS_CREATE), createIDCard)
  .get(protect, requirePermission(PERMISSIONS.IDCARDS_VIEW), getIDCards);

router.route('/:id')
  .get(protect, requirePermission(PERMISSIONS.IDCARDS_VIEW), getIDCardById)
  .put(protect, requirePermission(PERMISSIONS.IDCARDS_UPDATE), updateIDCard);

router.post('/bulk', protect, requirePermission(PERMISSIONS.IDCARDS_CREATE), bulkGenerateIDCards);
router.post('/:id/report-lost', protect, requirePermission(PERMISSIONS.IDCARDS_VIEW), reportLostCard);
router.post('/:id/renew', protect, requirePermission(PERMISSIONS.IDCARDS_UPDATE), renewIDCard);
router.get('/:id/pdf', protect, requirePermission(PERMISSIONS.IDCARDS_VIEW), generateIDCardPDF);

module.exports = router;
