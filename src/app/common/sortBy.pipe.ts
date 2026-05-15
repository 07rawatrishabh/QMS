import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'sortBy'
})
export class SortByPipe implements PipeTransform {
    transform(items: any[], field: string): any[] {
        console.log("field", items, field);

        if (!items) {
            return [];
        }

        return items.sort((a, b) => a[field].localeCompare(b[field]));
    }
}
