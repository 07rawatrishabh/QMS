
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'orderBy'
})
export class OrderPipe implements PipeTransform {

    transform(value: any[], expression?: any, reverse?: boolean): any {
        if (!value) {
            return value;
        }

        const array: any[] = value.sort((a: any, b: any): number => {
            if (!expression) {
                return a > b ? 1 : -1;
            }

            const aValue = this.getValue(a, expression);
            const bValue = this.getValue(b, expression);

            return aValue > bValue ? 1 : -1;
        });

        if (reverse) {
            return array.reverse();
        }

        return array;
    }

    private getValue(item: any, expression: string): any {
        if (expression.indexOf('.') === -1) {
            return item[expression];
        }
        return expression.split('.').reduce((o, i) => o[i], item);
    }
}
