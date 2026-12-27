-- create DATABASE kodaweekly10

-- DROP DATABASE IF EXISTS kodaweekly10 WITH (FORCE);

-- DELETE FROM flyway_schema_history WHERE version = '4';

-- SELECT * FROM users
-- WHERE email = 'admin@kodadesk.com';

-- DELETE FROM flyway_schema_history WHERE version = '9';

-- ALTER TABLE categories
-- DROP COLUMN requires_approval;


SELECT
    ta.id,
    ta.ticket_id,
    ta.requested_by,
    ta.status,
    t.status AS ticket_status,
    t.support_team_id,
    t.assignee_id
FROM ticket_approvals ta
JOIN tickets t ON t.id = ta.ticket_id
WHERE ta.status = 'APPROVED';