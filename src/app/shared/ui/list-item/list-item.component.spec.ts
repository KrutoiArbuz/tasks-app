import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListItemComponent } from './list-item.component';
import { List } from '../../../modules/lists/models/list.model';
import { Timestamp } from '@angular/fire/firestore';

describe('ListItemComponent', () => {
  let component: ListItemComponent;
  let fixture: ComponentFixture<ListItemComponent>;

  const mockList: List = {
    id: 'list-1',
    title: 'Test List',
    color: '#ff0000',
    ownerId: 'user-1',
    sharedWith: [],
    createdAt: Timestamp.now(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListItemComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListItemComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('list', mockList);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('list input', () => {
    it('should accept required list', () => {
      expect(component.list()).toBe(mockList);
    });

    it('should update when list changes', () => {
      const newList = { ...mockList, id: 'list-2' };
      fixture.componentRef.setInput('list', newList);
      expect(component.list()).toBe(newList);
    });
  });

  describe('menuOpen signal', () => {
    it('should default to false', () => {
      expect(component['menuOpen']()).toBe(false);
    });
  });

  describe('onDelete', () => {
    it('should close menu and emit itemDelete', () => {
      component['menuOpen'].set(true);
      const emitSpy = jest.spyOn(component.itemDelete, 'emit');
      component['onDelete']();
      expect(component['menuOpen']()).toBe(false);
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('onShare', () => {
    it('should close menu and emit itemShare', () => {
      component['menuOpen'].set(true);
      const emitSpy = jest.spyOn(component.itemShare, 'emit');
      component['onShare']();
      expect(component['menuOpen']()).toBe(false);
      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('outputs', () => {
    it('should have itemSelect output', () => {
      expect(component.itemSelect).toBeDefined();
    });

    it('should have itemDelete output', () => {
      expect(component.itemDelete).toBeDefined();
    });

    it('should have itemShare output', () => {
      expect(component.itemShare).toBeDefined();
    });
  });
});
