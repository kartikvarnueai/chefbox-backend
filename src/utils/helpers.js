
/**
 * Calculates percentages for an array of numbers using the Largest Remainder Method
 * to ensure the sum is always exactly 100.
 * @param {number[]} values Array of raw values
 * @returns {number[]} Array of rounded percentages summing to 100
 */
export function calculatePercentages(values) {
    const total = values.reduce((sum, val) => sum + val, 0);
    if (total === 0) return values.map(() => 0);

    const rawPercentages = values.map(val => (val / total) * 100);
    const flooredPercentages = rawPercentages.map(p => Math.floor(p));
    let currentSum = flooredPercentages.reduce((sum, p) => sum + p, 0);
    const remainder = 100 - currentSum;

    if (remainder === 0) return flooredPercentages;

    // Calculate fractional parts and track original index
    const fractions = rawPercentages.map((p, i) => ({
        fraction: p - Math.floor(p),
        index: i
    }));

    // Sort by fractional part descending
    fractions.sort((a, b) => b.fraction - a.fraction);

    // Distribute the remainder to the ones with the largest fractional parts
    for (let i = 0; i < remainder; i++) {
        flooredPercentages[fractions[i].index]++;
    }

    return flooredPercentages;
}

export function auditFields() {
    return {
        CreatedBy: { type: 'STRING', allowNull: true },
        Created: { type: 'DATEONLY', allowNull: true },
        ModifiedBy: { type: 'STRING', allowNull: true },
        Modified: { type: 'DATEONLY', allowNull: true },
        IsDeleted: { type: 'BOOLEAN', allowNull: false, defaultValue: false },
        Status: { type: 'ENUM', values: ['Pending', 'Submitted'], allowNull: true }
    };
}
