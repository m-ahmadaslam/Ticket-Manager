const express = require('express');
const router = express.Router();

const organizationController = require('../controllers/organizationController');

const roleMiddleware = require('../middleware/roleMiddleware');

router.post('/', organizationController.createOrganization);
router.post('/:id/invite/', roleMiddleware('admin'), organizationController.inviteUser);
router.get('/:id/members', organizationController.getOrganizationMembers);

module.exports = router;


