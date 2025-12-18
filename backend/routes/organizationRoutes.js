const express = require('express');
const router = express.Router();

const organizationController = require('../controllers/organizationController');
const authMiddleware = require('../middleware/jwtmiddleware');
const roleMiddleware = require('../middleware/rolemiddleware');

router.post('/', authMiddleware, organizationController.createOrganization);
router.post('/:id/invite/', authMiddleware, roleMiddleware('admin'), organizationController.inviteUser);
router.get('/:id/members', authMiddleware, organizationController.getOrganizationMembers);

module.exports = router;    


