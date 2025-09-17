-- Script to generate monthly bills for all active meters
-- This would typically be run as a scheduled job

DO $$
DECLARE
    meter_record RECORD;
    bill_start DATE;
    bill_end DATE;
    current_month DATE;
BEGIN
    -- Set the billing period (previous month)
    current_month := DATE_TRUNC('month', CURRENT_DATE);
    bill_start := current_month - INTERVAL '1 month';
    bill_end := current_month - INTERVAL '1 day';
    
    -- Loop through all active meters
    FOR meter_record IN 
        SELECT m.id, m.user_id, m.meter_number
        FROM meters m
        WHERE m.status = 'active'
    LOOP
        -- Check if bill already exists for this period
        IF NOT EXISTS (
            SELECT 1 FROM bills 
            WHERE meter_id = meter_record.id 
            AND bill_period_start = bill_start 
            AND bill_period_end = bill_end
        ) THEN
            -- Get readings for the billing period
            DECLARE
                current_reading DECIMAL(10,2);
                previous_reading DECIMAL(10,2);
                units_consumed DECIMAL(10,2);
                bill_amount DECIMAL(10,2);
                due_date DATE;
            BEGIN
                -- Get current reading (end of period)
                SELECT reading_value INTO current_reading
                FROM readings 
                WHERE meter_id = meter_record.id 
                AND reading_date <= bill_end
                ORDER BY reading_date DESC 
                LIMIT 1;
                
                -- Get previous reading (start of period)
                SELECT reading_value INTO previous_reading
                FROM readings 
                WHERE meter_id = meter_record.id 
                AND reading_date <= bill_start
                ORDER BY reading_date DESC 
                LIMIT 1;
                
                -- Calculate consumption and amount
                IF current_reading IS NOT NULL THEN
                    previous_reading := COALESCE(previous_reading, 0);
                    units_consumed := GREATEST(0, current_reading - previous_reading);
                    
                    -- Simple tiered calculation (can be enhanced)
                    CASE 
                        WHEN units_consumed <= 50 THEN
                            bill_amount := units_consumed * 45.00;
                        WHEN units_consumed <= 100 THEN
                            bill_amount := (50 * 45.00) + ((units_consumed - 50) * 55.00);
                        WHEN units_consumed <= 200 THEN
                            bill_amount := (50 * 45.00) + (50 * 55.00) + ((units_consumed - 100) * 65.00);
                        ELSE
                            bill_amount := (50 * 45.00) + (50 * 55.00) + (100 * 65.00) + ((units_consumed - 200) * 75.00);
                    END CASE;
                    
                    due_date := bill_end + INTERVAL '30 days';
                    
                    -- Insert the bill
                    INSERT INTO bills (
                        user_id, meter_id, bill_period_start, bill_period_end,
                        previous_reading, current_reading, units_consumed,
                        rate_per_unit, amount, status, due_date
                    ) VALUES (
                        meter_record.user_id, meter_record.id, bill_start, bill_end,
                        previous_reading, current_reading, units_consumed,
                        CASE WHEN units_consumed > 0 THEN bill_amount / units_consumed ELSE 0 END,
                        bill_amount, 'pending', due_date
                    );
                    
                    RAISE NOTICE 'Generated bill for meter % (User %): % kWh = ₦%', 
                        meter_record.meter_number, meter_record.user_id, units_consumed, bill_amount;
                END IF;
            END;
        END IF;
    END LOOP;
    
    RAISE NOTICE 'Monthly bill generation completed for period % to %', bill_start, bill_end;
END $$;
